#!/usr/bin/env python3
"""Static file server + /api/tts + Google Sign-In & SQLite cloud sync for Tĩnh Tâm."""
import asyncio
import hashlib
import http.cookies
import json
import os
import re
import secrets
import socket
import sqlite3
import threading
import time
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

import edge_tts

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'tinhtam.db')
CFG_PATH = os.path.join(BASE_DIR, 'server_config.json')
TTS_CACHE_DIR = os.path.join(BASE_DIR, '.tts_cache')
os.makedirs(TTS_CACHE_DIR, exist_ok=True)

ALLOWED_VOICES = {
    'vi-VN-HoaiMyNeural',
}
CACHE = {}
MAX_CACHE = 128
TTS_LOCK = threading.Lock()
DB_LOCK = threading.Lock()


def init_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    with conn:
        conn.execute(
            'CREATE TABLE IF NOT EXISTS users ('
            'id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, picture TEXT, created_at INTEGER)'
        )
        conn.execute(
            'CREATE TABLE IF NOT EXISTS sessions ('
            'token TEXT PRIMARY KEY, user_id TEXT, expires_at INTEGER)'
        )
        conn.execute(
            'CREATE TABLE IF NOT EXISTS user_data ('
            'user_id TEXT PRIMARY KEY, data_json TEXT, updated_at INTEGER)'
        )
    return conn


DB = init_db()


def get_google_client_id() -> str:
    env_id = os.environ.get('GOOGLE_CLIENT_ID', '').strip()
    if env_id:
        return env_id
    if os.path.exists(CFG_PATH):
        try:
            with open(CFG_PATH, 'r', encoding='utf-8') as f:
                return (json.load(f).get('googleClientId') or '').strip()
        except Exception:
            pass
    return ''


def verify_google_token(id_token: str, expected_aud: str) -> dict:
    url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + urllib.parse.quote(id_token)
    req = urllib.request.Request(url, headers={'Accept': 'application/json'})
    with urllib.request.urlopen(req, timeout=10) as resp:
        info = json.loads(resp.read().decode('utf-8'))
    if not info.get('sub') or not info.get('email'):
        raise ValueError('Token thiếu thông tin tài khoản')
    if expected_aud and info.get('aud') != expected_aud:
        raise ValueError('Token không khớp Google Client ID')
    if str(info.get('email_verified', '')).lower() not in ('true', '1'):
        raise ValueError('Email Google chưa được xác minh')
    return {
        'id': info['sub'],
        'email': info['email'],
        'name': info.get('name') or info['email'].split('@')[0],
        'picture': info.get('picture') or '',
    }


SANSKRIT_MAP = str.maketrans({
    'ā': 'a', 'Ā': 'A', 'ī': 'i', 'Ī': 'I', 'ū': 'u', 'Ū': 'U',
    'ṛ': 'ri', 'Ṛ': 'Ri', 'ṝ': 'ri', 'Ṝ': 'Ri', 'ḷ': 'li', 'Ḷ': 'Li',
    'ṃ': 'm', 'Ṃ': 'M', 'ṁ': 'm', 'Ṁ': 'M', 'ḥ': 'h', 'Ḥ': 'H',
    'ṅ': 'ng', 'Ṅ': 'Ng', 'ñ': 'nh', 'Ñ': 'Nh', 'ṭ': 't', 'Ṭ': 'T',
    'ḍ': 'd', 'Ḍ': 'D', 'ṇ': 'n', 'Ṇ': 'N', 'ś': 'sh', 'Ś': 'Sh',
    'ṣ': 'sh', 'Ṣ': 'Sh', '…': ', ', '–': ' - ', '—': ' - ',
})


def prep_tts_text(text: str) -> str:
    s = text.translate(SANSKRIT_MAP)
    s = re.sub(r'\bv\.v\.?', 'vân vân', s, flags=re.I)
    s = re.sub(r'^(\d+)\.\s*', r'Phần \1, ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    if s and s == s.upper() and any(c.isalpha() for c in s):
        s = s.lower().capitalize()
    if s and s[-1] not in '.!?,;:':
        s += '.'
    return s


async def synthesize(text: str, voice: str, rate: str) -> bytes:
    clean_text = prep_tts_text(text)
    key = (voice, rate, clean_text)
    if key in CACHE:
        return CACHE[key]
    h = hashlib.sha256(f'{voice}|{rate}|{clean_text}'.encode('utf-8')).hexdigest()[:24]
    disk_path = os.path.join(TTS_CACHE_DIR, h + '.mp3')
    if os.path.exists(disk_path):
        with open(disk_path, 'rb') as f:
            data = f.read()
        if data:
            CACHE[key] = data
            return data
    last_err = None
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(clean_text, voice, rate=rate, connect_timeout=6, receive_timeout=8)
            chunks = []
            async for msg in comm.stream():
                if msg['type'] == 'audio':
                    chunks.append(msg['data'])
            data = b''.join(chunks)
            if data:
                if len(CACHE) >= MAX_CACHE:
                    CACHE.pop(next(iter(CACHE)))
                CACHE[key] = data
                try:
                    with open(disk_path, 'wb') as f:
                        f.write(data)
                except Exception:
                    pass
                return data
        except Exception as e:
            last_err = e
            await asyncio.sleep(0.2)
    raise last_err or RuntimeError('Empty audio')


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.split('?')[0].endswith(('.html', '.js', '.css', '/')):
            self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def send_json(self, code: int, payload: dict, extra_headers=None):
        raw = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        if extra_headers:
            for k, v in extra_headers:
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    def read_json_body(self, limit=2_000_000):
        length = int(self.headers.get('Content-Length', 0))
        if length <= 0 or length > limit:
            raise ValueError('Invalid body size')
        return json.loads(self.rfile.read(length).decode('utf-8'))

    def get_session_user(self):
        cookie_hdr = self.headers.get('Cookie', '')
        if not cookie_hdr:
            return None, None
        c = http.cookies.SimpleCookie()
        c.load(cookie_hdr)
        morsel = c.get('tt_session')
        if not morsel:
            return None, None
        token = morsel.value
        now = int(time.time())
        with DB_LOCK:
            row = DB.execute(
                'SELECT u.id, u.email, u.name, u.picture FROM sessions s '
                'JOIN users u ON s.user_id = u.id WHERE s.token = ? AND s.expires_at > ?',
                (token, now),
            ).fetchone()
        return (dict(row), token) if row else (None, None)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == '/api/tts':
            return self.handle_tts(urllib.parse.parse_qs(parsed.query))
        if parsed.path == '/api/auth/config':
            return self.send_json(200, {'googleClientId': get_google_client_id()})
        if parsed.path == '/api/auth/me':
            user, _ = self.get_session_user()
            if not user:
                return self.send_json(200, {'user': None})
            with DB_LOCK:
                row = DB.execute('SELECT data_json, updated_at FROM user_data WHERE user_id = ?', (user['id'],)).fetchone()
            data = json.loads(row['data_json']) if row else None
            return self.send_json(200, {'user': user, 'data': data, 'updatedAt': row['updated_at'] if row else None})
        if parsed.path == '/api/sync':
            user, _ = self.get_session_user()
            if not user:
                return self.send_json(401, {'error': 'Chưa đăng nhập'})
            with DB_LOCK:
                row = DB.execute('SELECT data_json, updated_at FROM user_data WHERE user_id = ?', (user['id'],)).fetchone()
            return self.send_json(200, {'data': json.loads(row['data_json']) if row else None, 'updatedAt': row['updated_at'] if row else None})
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == '/api/tts':
            try:
                data = self.read_json_body(16_000)
            except Exception:
                return self.send_error(400, 'Invalid JSON')
            return self.handle_tts({k: [str(v)] for k, v in data.items()})

        if parsed.path == '/api/auth/config':
            try:
                data = self.read_json_body(4096)
            except Exception:
                return self.send_json(400, {'error': 'Dữ liệu không hợp lệ'})
            cid = (data.get('googleClientId') or '').strip()
            if cid and not cid.endswith('.apps.googleusercontent.com'):
                return self.send_json(400, {'error': 'Google Client ID thường kết thúc bằng .apps.googleusercontent.com'})
            with open(CFG_PATH, 'w', encoding='utf-8') as f:
                json.dump({'googleClientId': cid}, f, ensure_ascii=False, indent=2)
            return self.send_json(200, {'ok': True, 'googleClientId': get_google_client_id()})

        if parsed.path == '/api/auth/google':
            cid = get_google_client_id()
            if not cid:
                return self.send_json(400, {'error': 'Chưa cấu hình Google Client ID'})
            try:
                body = self.read_json_body(16_000)
                credential = body.get('credential', '')
                user = verify_google_token(credential, cid)
            except Exception as e:
                return self.send_json(401, {'error': f'Xác thực Google thất bại: {e}'})
            now = int(time.time())
            token = secrets.token_urlsafe(32)
            expires = now + 30 * 86400
            with DB_LOCK:
                with DB:
                    DB.execute(
                        'INSERT INTO users (id, email, name, picture, created_at) VALUES (?, ?, ?, ?, ?) '
                        'ON CONFLICT(id) DO UPDATE SET email=excluded.email, name=excluded.name, picture=excluded.picture',
                        (user['id'], user['email'], user['name'], user['picture'], now),
                    )
                    DB.execute('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', (token, user['id'], expires))
                row = DB.execute('SELECT data_json, updated_at FROM user_data WHERE user_id = ?', (user['id'],)).fetchone()
            cloud_data = json.loads(row['data_json']) if row else None
            cookie = f'tt_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={30 * 86400}'
            return self.send_json(
                200,
                {'user': user, 'data': cloud_data, 'updatedAt': row['updated_at'] if row else None},
                extra_headers=[('Set-Cookie', cookie)],
            )

        if parsed.path == '/api/auth/logout':
            _, token = self.get_session_user()
            if token:
                with DB_LOCK:
                    with DB:
                        DB.execute('DELETE FROM sessions WHERE token = ?', (token,))
            return self.send_json(200, {'ok': True}, extra_headers=[('Set-Cookie', 'tt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0')])

        if parsed.path == '/api/sync':
            user, _ = self.get_session_user()
            if not user:
                return self.send_json(401, {'error': 'Chưa đăng nhập'})
            try:
                body = self.read_json_body(2_000_000)
                data = body.get('data')
                if not isinstance(data, dict):
                    raise ValueError('Thiếu dữ liệu')
            except Exception as e:
                return self.send_json(400, {'error': str(e)})
            now = int(time.time())
            with DB_LOCK:
                with DB:
                    DB.execute(
                        'INSERT INTO user_data (user_id, data_json, updated_at) VALUES (?, ?, ?) '
                        'ON CONFLICT(user_id) DO UPDATE SET data_json=excluded.data_json, updated_at=excluded.updated_at',
                        (user['id'], json.dumps(data, ensure_ascii=False), now),
                    )
            return self.send_json(200, {'ok': True, 'updatedAt': now})

        self.send_error(404)

    def handle_tts(self, qs):
        text = (qs.get('text') or [''])[0].strip()
        voice = (qs.get('voice') or ['vi-VN-HoaiMyNeural'])[0]
        try:
            rate_f = float((qs.get('rate') or ['1'])[0])
        except ValueError:
            rate_f = 1.0
        if not text or len(text) > 1000:
            self.send_error(400, 'Invalid text')
            return
        if voice not in ALLOWED_VOICES:
            voice = 'vi-VN-HoaiMyNeural'
        rate_str = '+0%'
        try:
            with TTS_LOCK:
                audio = asyncio.run(synthesize(text, voice, rate_str))
        except Exception as e:
            self.send_error(502, f'TTS error: {e}')
            return
        self.send_response(200)
        self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Content-Length', str(len(audio)))
        self.send_header('Cache-Control', 'public, max-age=3600')
        self.end_headers()
        self.wfile.write(audio)


class DualStackServer(ThreadingHTTPServer):
    address_family = socket.AF_INET6
    allow_reuse_address = True

    def server_bind(self):
        self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        super().server_bind()


if __name__ == '__main__':
    os.chdir(BASE_DIR)
    port = int(os.environ.get('PORT', '8108'))
    srv = DualStackServer(('::', port), Handler)
    print(f'Serving Tĩnh Tâm on http://localhost:{port}/')
    srv.serve_forever()

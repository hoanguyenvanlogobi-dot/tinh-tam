(function () {
  const $ = s => document.querySelector(s);
  const KEY = 'tinhtam.v1';
  const S = Object.assign({
    chant: 'adida', counts: {}, goals: {}, plain: false, plainCopy: false,
    auto: true, large: false, bell: false, dark: false, voice: 'neural:vi-VN-HoaiMyNeural', rate: '1',
    journal: [], custom: [], book: null, progress: {}, copies: {}, pos: {}, prayer: PRAYER, font: 22,
    points: 0, checkins: [], daily: {}, dailyReward: {}, certs: [], userName: '', unlocked: ['voluongtho'], keys: 0, keyedWorks: [], loginKeyUsers: [], showBuddha: true, buddhaImg: 'buddha-1.jpg', hnContacts: []
  }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  let currentUser = null, syncTimer = null;
  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(S));
    if (currentUser) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => syncToCloud(false), 1200);
    }
  };

  /* ---------- Chuẩn hóa chuỗi ---------- */
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đð]/g, 'd').replace(/Đ/g, 'D');
  const words = s => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const norm = (s, plain) => {
    let t = s.normalize('NFC').toLowerCase();
    if (plain) t = fold(t);
    return words(t).join(' ');
  };

  /* ---------- Chuông (Web Audio) ---------- */
  let ac;
  function bell(strong) {
    if (!S.bell) return;
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const now = ac.currentTime;
    [[528, 1], [1056, .35], [1584, .15]].forEach(([f, v]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = strong ? f * .75 : f; o.type = 'sine';
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(v * (strong ? .35 : .18), now + .01);
      g.gain.exponentialRampToValueAtTime(.0001, now + (strong ? 4 : 1.8));
      o.connect(g).connect(ac.destination); o.start(now); o.stop(now + 4.2);
    });
  }

  /* ---------- TTS (Ưu tiên giọng Hoài My, tự chuyển giọng thiết bị nếu không có máy chủ) ---------- */
  let speechRun = 0, session = null, audioUrl, ttsDown = false;
  const player = new Audio();
  player.preload = 'auto';
  const neuralCache = new Map();
  $('#rate').value = S.rate || '1';

  function unlockAudio() {
    try {
      player.muted = true;
      player.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const pr = player.play();
      if (pr && pr.then) pr.then(() => { player.pause(); player.muted = false; }).catch(() => { player.muted = false; });
      else { player.pause(); player.muted = false; }
    } catch { player.muted = false; }
  }
  function cancelAudio() {
    player.onended = null; player.onerror = null;
    try { player.pause(); } catch {}
    if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch {}
  }
  function clearHighlight(nodes) {
    (nodes || []).forEach(n => n && n.classList.remove('speaking'));
  }
  function stopSpeak() {
    speechRun++;
    if (session) {
      const { btn, initial, info, nodes, onEnd } = session;
      btn.textContent = initial;
      if (info) info.textContent = '';
      clearHighlight(nodes);
      session = null;
      cancelAudio();
      onEnd && onEnd();
    } else cancelAudio();
    $('#stopAll').hidden = true;
  }
  function splitSpeech(text, node) {
    return (text.match(/.{1,380}(?:\s+|$)|\S{1,380}/gu) || []).map(t => ({ text: t.trim(), nodes: node ? [node] : [] })).filter(t => t.text);
  }
  function groupSpeech(ps) {
    const out = [];
    let buf = '', nodes = [];
    const flush = () => {
      if (buf.trim()) {
        if (buf.length <= 420) out.push({ text: buf.trim(), nodes });
        else splitSpeech(buf.trim(), nodes[0]).forEach((c, idx) => out.push({ text: c.text, nodes: idx === 0 ? nodes : [] }));
      }
      buf = ''; nodes = [];
    };
    ps.forEach(p => {
      const t = p.textContent.trim();
      if (!t) return;
      const sep = buf ? (/[.!?…:;]$/.test(buf) ? ' ' : '. ') : '';
      if (buf && (buf + sep + t).length > 480) flush();
      buf += (buf ? (/[.!?…:;]$/.test(buf) ? ' ' : '. ') : '') + t;
      nodes.push(p);
    });
    flush();
    if (out.length > 1 && out[out.length - 1].text.length < 80) {
      const last = out.pop(), prev = out[out.length - 1];
      prev.text += (/[.!?…:;]$/.test(prev.text) ? ' ' : '. ') + last.text;
      prev.nodes = prev.nodes.concat(last.nodes);
    }
    return out;
  }
  async function fetchNeural(text) {
    if (ttsDown) throw new Error('NO_BACKEND');
    if (neuralCache.has(text)) return neuralCache.get(text);
    const p = (async () => {
      for (let i = 0; i < 2; i++) {
        const ctrl = new AbortController();
        const tm = setTimeout(() => ctrl.abort(), 5500);
        try {
          const r = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ voice: 'vi-VN-HoaiMyNeural', rate: 1, text }),
            signal: ctrl.signal
          });
          clearTimeout(tm);
          if (r.ok) return r.blob();
          if (r.status === 404 || r.status === 405 || r.status === 501) { ttsDown = true; throw new Error('NO_BACKEND'); }
        } catch (err) {
          clearTimeout(tm);
          if (err && err.message === 'NO_BACKEND') throw err;
        }
        await new Promise(res => setTimeout(res, 200));
      }
      throw new Error('TTS_FAILED');
    })().catch(err => { neuralCache.delete(text); throw err; });
    if (neuralCache.size > 60) neuralCache.delete(neuralCache.keys().next().value);
    neuralCache.set(text, p);
    return p;
  }
  function pickViVoice() {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices() || [];
    return vs.find(v => /vi/i.test(v.lang) && /hoaimy|linh/i.test(v.name)) ||
      vs.find(v => /vi/i.test(v.lang)) || null;
  }
  function speakBrowser(text, rate, token, onDone, onFail) {
    if (!window.speechSynthesis) { onFail(); return; }
    const sentences = (text.match(/.{1,190}(?:[.,;!?\n]+|\s+|$)|\S{1,190}/gu) || []).map(s => s.trim()).filter(Boolean);
    if (!sentences.length) { onDone(); return; }
    let idx = 0;
    const voice = pickViVoice();
    const next = () => {
      if (token !== speechRun) return;
      if (idx >= sentences.length) { onDone(); return; }
      const u = new SpeechSynthesisUtterance(sentences[idx++]);
      u.lang = 'vi-VN';
      if (voice) u.voice = voice;
      u.rate = rate;
      u.onend = next;
      u.onerror = () => { if (token === speechRun) onFail(); };
      speechSynthesis.speak(u);
    };
    next();
  }
  async function playChunk() {
    if (!session) return;
    const token = ++speechRun, a = session, part = a.parts[a.index];
    if (!part) {
      const info = a.info;
      stopSpeak();
      if (info) info.textContent = 'Đã đọc xong.';
      return;
    }
    clearHighlight(a.nodes);
    a.nodes = part.nodes || [];
    if (a.nodes.length) {
      a.nodes.forEach(n => n.classList.add('speaking'));
      a.nodes[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const rate = +$('#rate').value || 1;
    const useBrowser = () => {
      if (token !== speechRun) return;
      if (a.info) a.info.textContent = `Đang đọc · ${a.index + 1} / ${a.parts.length} · Giọng thiết bị`;
      speakBrowser(part.text, rate, token, () => {
        if (token !== speechRun) return;
        a.index++; playChunk();
      }, () => {
        if (token !== speechRun) return;
        const info = a.info;
        stopSpeak();
        if (info) info.textContent = 'Trình duyệt chưa hỗ trợ đọc giọng nói trên thiết bị này.';
      });
    };
    if (!hasBackend || ttsDown) { useBrowser(); return; }
    if (a.info) a.info.textContent = `Đang tải giọng Hoài My (${a.index + 1} / ${a.parts.length})…`;
    try {
      const blob = await fetchNeural(part.text);
      if (token !== speechRun) return;
      for (let k = 1; k <= 2; k++) {
        const np = a.parts[a.index + k];
        if (np) fetchNeural(np.text).catch(() => {});
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = URL.createObjectURL(blob);
      player.src = audioUrl;
      player.playbackRate = rate;
      player.onended = () => {
        if (token !== speechRun) return;
        a.index++; playChunk();
      };
      player.onerror = () => {
        if (token !== speechRun) return;
        useBrowser();
      };
      await player.play();
      if (token === speechRun && a.info) a.info.textContent = `Đang đọc · ${a.index + 1} / ${a.parts.length} · Hoài My`;
    } catch (e) {
      if (token !== speechRun) return;
      useBrowser();
    }
  }
  function startSpeech(btn, info, parts, onEnd) {
    if (session && session.btn === btn) { stopSpeak(); return; }
    stopSpeak();
    if (!parts.length) { if (info) info.textContent = 'Không có nội dung để đọc.'; return; }
    unlockAudio();
    session = { btn, info, initial: btn.textContent, index: 0, parts, onEnd };
    btn.textContent = btn === $('#speakAll') ? 'Tạm dừng' : 'Dừng đọc';
    $('#stopAll').hidden = btn !== $('#speakAll');
    playChunk();
  }
  $('#rate').onchange = () => {
    S.rate = $('#rate').value; save();
    player.playbackRate = +S.rate || 1;
  };

  /* ---------- Tabs ---------- */
  function tab(id) {
    stopSpeak(); resetListen();
    document.querySelectorAll('.tab').forEach(t => t.hidden = t.id !== id);
    document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
    if (id === 'prayers') renderVanKhan();
    if (id === 'pureland') renderTinhDo();
    if (id === 'merit') renderMerit();
    if (id === 'journal') renderJournal();
  }
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = e => { e.preventDefault(); tab(b.dataset.tab); });

  /* ---------- Mục tiêu ---------- */
  function fillGoal(sel) { GOALS.forEach(g => sel.add(new Option(`${g} vòng × 108`, g))); }
  function meter(box, total, goal) {
    const target = goal * 108;
    const rounds = Math.floor(total / 108), rest = total % 108;
    box.querySelector('.status').innerHTML =
      `${rounds} vòng trọn · ${rest} biến lẻ · ${total} / ${target} biến` +
      (total >= target ? ' <span class="ok">✓ Đạt mục tiêu</span>' : '');
    const p = box.querySelector('progress');
    if (p) { p.max = target; p.value = Math.min(total, target); }
  }

  /* ---------- Tràng hạt ---------- */
  const beadsSvg = $('#beads');
  beadsSvg.innerHTML = '<circle class="ring" cx="150" cy="150" r="132" stroke-width="1"/>' +
    Array.from({ length: 108 }, (_, i) => {
      const a = (i * 360 / 108 - 90) * Math.PI / 180, big = i % 27 === 0;
      return `<circle class="b${big ? ' big' : ''}" cx="${(150 + 132 * Math.cos(a)).toFixed(2)}" cy="${(150 + 132 * Math.sin(a)).toFixed(2)}" r="${big ? 4.5 : 2.7}"/>`;
    }).join('');
  const beads = [...beadsSvg.querySelectorAll('circle.b')];

  /* ---------- Trì niệm ---------- */
  const choose = $('#choose');
  CHANTS.forEach(c => choose.add(new Option(c.name, c.id)));
  fillGoal($('#rounds .goal'));
  const chant = () => CHANTS.find(c => c.id === S.chant) || CHANTS[0];
  const total = () => S.counts[S.chant] || 0;

  function renderChant() {
    const c = chant();
    choose.value = c.id;
    const h = $('#phrase');
    h.textContent = c.text;
    h.className = c.text.length > 60 ? 'long' : c.text.length > 24 ? 'medium' : '';
    $('#entry').setAttribute('aria-label', 'Gõ ' + c.text);
    $('#entry').placeholder = c.text.length > 40 ? 'Gõ lại nội dung phía trên…' : 'Gõ câu niệm Phật tại đây…';
    const src = $('#source');
    src.hidden = !c.source; if (c.source) src.href = c.source;
    $('#plain').checked = S.plain;
    $('#rounds .goal').value = S.goals[c.id] || 1;
    renderCount();
    const b = c.benefit;
    $('#benefit .body').innerHTML =
      `<h3>${b.title}</h3><p>${b.text}</p>` +
      (b.quote ? `<blockquote>${b.quote}</blockquote>` : '') +
      (b.note ? `<p><em>${b.note}</em></p>` : '') +
      `<h3>Nghiên cứu về thiền trì chú</h3><p>${RESEARCH} <a href="https://pubmed.ncbi.nlm.nih.gov/?term=mantra+meditation+review" target="_blank" rel="noopener">Xem trên PubMed</a></p>` +
      `<p class="disclaimer">${DISCLAIMER}</p>`;
  }
  function renderCount(pop) {
    const t = total(), n = t % 108, full = t > 0 && n === 0;
    const c = $('#count');
    c.textContent = full ? 108 : n;
    if (pop) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    beads.forEach((b, i) => {
      b.classList.toggle('done', full || i < n);
      b.classList.toggle('now', !full && i === n - 1);
    });
    meter($('#rounds'), t, S.goals[S.chant] || 1);
  }
  function msg(text, err) { const m = $('#msg'); m.textContent = text; m.classList.toggle('err', !!err); }

  let lastRec = 0;
  function record() {
    if (Date.now() - lastRec < 300) return;
    lastRec = Date.now();
    const c = chant();
    S.lifetime = (S.lifetime || 0) + 1;
    S.counts[c.id] = total() + 1;
    const t = total();
    const rewardMsg = awardPractice('c:' + c.id, c.name, t);
    if (t % 108 === 0) {
      bell(true);
      log('Trì niệm', c.name, `Trọn vòng ${t / 108} · 108 biến`);
      msg(rewardMsg || `Viên mãn vòng ${t / 108}. Nam mô A Di Đà Phật 🙏`);
    } else { bell(); msg(rewardMsg || ''); }
    save(); renderCount(true);
    $('#entry').value = '';
  }
  const matches = v => norm(v, S.plain) === norm(chant().text, S.plain);

  $('#chant').onsubmit = e => {
    e.preventDefault();
    const v = $('#entry').value;
    if (!v.trim()) return;
    if (matches(v)) record();
    else msg('Chưa khớp với câu niệm, xin gõ lại chậm rãi.' + (S.plain ? '' : ' (Có thể bật “Cho phép gõ không dấu”.)'), true);
  };
  $('#entry').oninput = e => { if (S.auto && e.target.value.trim() && matches(e.target.value)) record(); };
  choose.onchange = () => { S.chant = choose.value; save(); stopSpeak(); resetListen(); msg(''); renderChant(); };
  $('#plain').onchange = e => { S.plain = e.target.checked; save(); };
  $('#rounds .goal').onchange = e => { S.goals[S.chant] = +e.target.value; save(); renderCount(); };
  $('#reset').onclick = () => {
    if (total() && !confirm('Đặt lại số đếm của câu niệm này về 0?')) return;
    if (total()) log('Trì niệm', chant().name, `${total()} biến`);
    S.counts[S.chant] = 0; save(); renderCount(); msg('');
  };

  const listen = $('#listenChant');
  function resetListen() { listen.textContent = 'Nghe câu niệm'; }
  listen.onclick = () => startSpeech(listen, $('#msg'), splitSpeech(chant().text));

  /* ---------- Hồi hướng ---------- */
  function openDedication(label) {
    stopSpeak();
    $('#offering').textContent = (S.userName ? S.userName + ' · ' : '') + label;
    $('#prayer').value = S.prayer;
    $('#prayerInfo').textContent = '';
    $('#dedication').showModal();
  }
  $('#dedicateChant').onclick = () => openDedication(`${chant().name} · ${total()} biến`);
  $('#prayer').oninput = e => { stopSpeak(); S.prayer = e.target.value; save(); };
  $('#restorePrayer').onclick = () => { stopSpeak(); $('#prayer').value = S.prayer = PRAYER; save(); };
  $('#sayPrayer').onclick = () => startSpeech($('#sayPrayer'), $('#prayerInfo'), $('#prayer').value.split('\n').flatMap(v => splitSpeech(v)));
  $('#dedication').addEventListener('close', () => {
    if ($('#offering').textContent) log('Hồi hướng', $('#offering').textContent.split(' · ')[0], 'Đã hồi hướng');
    stopSpeak();
  });

  /* ---------- Đọc & chép ---------- */
  const WORKS = { voluongtho: 'Kinh Vô Lượng Thọ', phapcu: 'Kinh Pháp Cú', diatang: 'Kinh Địa Tạng', vulan: 'Kinh Vu Lan Báo Hiếu', phaphoa: 'Kinh Diệu Pháp Liên Hoa' };
  const WORK_ORDER = ['voluongtho', 'diatang', 'vulan', 'phaphoa'];
  const UNLOCK_COST = 1000;
  const partCount = w => w === 'vulan' ? 'Nghi thức và 2 bài kinh' : SUTRAS[w].parts.length + ' phẩm';
  const PARTS = [];
  Object.keys(WORKS).forEach(w => SUTRAS[w].parts.forEach((p, i) => PARTS.push({
    id: w + '-' + i, work: w, part: i, title: p.title, lines: p.lines, credit: p.credit, url: p.url, source: p.source, explain: p.explain || '',
    name: w === 'vulan' ? p.title : SUTRAS[w].name + ' · ' + p.title
  })));
  const allBooks = () => BOOKS.concat(PARTS, S.custom);
  const findBook = id => allBooks().find(b => b.id === id);
  const book = () => findBook(S.book);
  const prog = id => S.progress[id] || 0;
  const partBook = (w, i) => PARTS.find(b => b.work === w && b.part === i);
  const isUnlocked = w => w === 'voluongtho' || w === 'phapcu' || (S.unlocked || []).includes(w);
  function workProgress(w) {
    const list = PARTS.filter(b => b.work === w);
    const done = list.filter(b => (S.copies[b.id] || 0) > 0 || prog(b.id) >= b.lines.length).length;
    return { done, total: list.length, pct: Math.round((done / list.length) * 100), completed: done >= list.length };
  }

  function renderFeatured() {
    const cur = book();
    $('#keyBadge').textContent = `🔑 ${S.keys || 0} chìa khóa · ${(S.points || 0).toLocaleString('vi-VN')} điểm`;
    $('#featured').innerHTML = Object.entries(WORKS).map(([w, t]) => {
      const open = isUnlocked(w), wp = workProgress(w);
      const sub = open ? `${partCount(w)} · Hoàn thiện ${wp.pct}%` : `🔒 Khóa · 1.000 điểm hoặc 1 chìa khóa`;
      return `<button data-work="${w}" class="${cur && cur.work === w ? 'active' : ''}${open ? '' : ' locked'}"><span>${t}</span><small>${sub}</small></button>`;
    }).join('');
    $('#featured').querySelectorAll('button').forEach(b => b.onclick = () => {
      const w = b.dataset.work;
      isUnlocked(w) ? openWork(w) : openUnlock(w);
    });
    $('#short').innerHTML = BOOKS.concat(S.custom).map(b =>
      `<button data-id="${b.id}" class="${b.id === S.book ? 'active' : ''}"><span>${esc(b.name)}</span><small>${esc(b.sub || b.lines.length + ' dòng')}</small></button>`).join('');
    $('#short').querySelectorAll('button').forEach(b => b.onclick = () => openBook(b.dataset.id));
    const list = $('#list'); list.innerHTML = '';
    const group = (label, items, disabled = false) => {
      const g = document.createElement('optgroup'); g.label = disabled ? label + ' (Chưa mở khóa)' : label;
      items.forEach(b => {
        const opt = new Option(b.work && b.work !== 'vulan' ? b.title : b.name, b.id);
        opt.disabled = disabled;
        g.append(opt);
      });
      list.append(g);
    };
    Object.entries(WORKS).forEach(([w, t]) => group(t, PARTS.filter(b => b.work === w), !isUnlocked(w)));
    group('Kinh, kệ ngắn', BOOKS);
    if (S.custom.length) group('Bài tự thêm', S.custom);
    if (S.book) list.value = S.book;
  }
  fillGoal($('#copies .goal'));

  let pendingUnlock = null;
  function openUnlock(w) {
    pendingUnlock = w;
    const idx = WORK_ORDER.indexOf(w), prev = WORK_ORDER[idx - 1];
    const prevName = WORKS[prev], wp = workProgress(prev), prevOpen = isUnlocked(prev);
    const prevOk = prevOpen && wp.completed;
    const pts = S.points || 0, ptsOk = pts >= UNLOCK_COST, keys = S.keys || 0, keyOk = keys >= 1;
    $('#unlockTitle').textContent = 'Mở khóa · ' + WORKS[w];
    const ck = $('#unlockKeyCond');
    ck.className = 'condRow' + (keyOk ? ' ok' : '');
    ck.textContent = (keyOk ? '✓ ' : '• ') + `Chìa khóa công đức: hiện có ${keys} chìa khóa (tặng +1 khi hoàn thiện 100% một bộ kinh)`;
    const c1 = $('#unlockPrevCond');
    c1.className = 'condRow' + (prevOk ? ' ok' : '');
    c1.textContent = (prevOk ? '✓ ' : '• ') + `Hoàn thiện 100% ${prevName}: ${wp.done} / ${wp.total} phần (${wp.pct}%)`;
    const c2 = $('#unlockPtsCond');
    c2.className = 'condRow' + (ptsOk ? ' ok' : '');
    c2.textContent = (ptsOk ? '✓ ' : '• ') + `Điểm công đức: ${pts.toLocaleString('vi-VN')} / ${UNLOCK_COST.toLocaleString('vi-VN')} điểm` + (ptsOk ? '' : ` (còn thiếu ${(UNLOCK_COST - pts).toLocaleString('vi-VN')} điểm)`);
    $('#unlockWithKey').disabled = !keyOk;
    $('#confirmUnlock').disabled = !(prevOk && ptsOk);
    $('#unlockModal').showModal();
  }
  function finishUnlock(w, logDetail) {
    S.unlocked = S.unlocked || ['voluongtho'];
    if (!S.unlocked.includes(w)) S.unlocked.push(w);
    log('Quy đổi công đức', WORKS[w], logDetail);
    bell(true); save();
    pendingUnlock = null;
    $('#unlockModal').close();
    renderFeatured();
    openWork(w);
  }
  $('#unlockWithKey').onclick = () => {
    if (!pendingUnlock || (S.keys || 0) < 1) return;
    S.keys -= 1;
    finishUnlock(pendingUnlock, 'Mở khóa bộ kinh · -1 Chìa khóa công đức');
  };
  $('#confirmUnlock').onclick = () => {
    if (!pendingUnlock) return;
    const idx = WORK_ORDER.indexOf(pendingUnlock), prev = WORK_ORDER[idx - 1];
    if (!isUnlocked(prev) || !workProgress(prev).completed || (S.points || 0) < UNLOCK_COST) return;
    S.points -= UNLOCK_COST;
    finishUnlock(pendingUnlock, `Mở khóa bộ kinh · -${UNLOCK_COST.toLocaleString('vi-VN')} điểm`);
  };

  /* Mục lục */
  let curWork;
  function meritHtml(w) {
    return (WORK_MERITS[w] || []).map(m =>
      `<h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><details><summary>Xem đoạn kinh đối chiếu · phẩm ${m.part}</summary><blockquote>${esc(m.quote)}</blockquote></details>`).join('') +
      `<p class="disclaimer">${DISCLAIMER}</p>`;
  }
  function openWork(w) {
    curWork = w;
    $('#workName').textContent = SUTRAS[w].name;
    $('#edition').textContent = partCount(w) + ' · ' + SUTRAS[w].parts[0].credit;
    $('#workInfo').open = false;
    $('#workInfo .body').innerHTML = meritHtml(w);
    $('#findPart').hidden = w === 'vulan';
    $('#findPart').value = '';
    renderParts();
    $('#chapters').showModal();
    $('#parts').scrollTop = 0;
  }
  function renderParts() {
    const q = fold($('#findPart').value.trim().toLowerCase()).replace(/^(pham|hoi) /, '');
    const rows = PARTS.filter(b => b.work === curWork).filter(b =>
      !q || (/^\d+$/.test(q) ? +q === b.part + 1 : fold(b.title.toLowerCase()).includes(q)));
    $('#parts').innerHTML = rows.length ? rows.map(b => {
      const p = Math.min(prog(b.id), b.lines.length), c = S.copies[b.id] || 0;
      const info = p || c ? `${p} / ${b.lines.length} dòng · ${c} biến` : `${b.lines.length} dòng`;
      return `<div><div><span>${esc(b.title)}</span><small>${info}</small></div><div>
        <button class="ghost small" data-read="${b.id}">${S.pos[b.id] ? 'Đọc tiếp' : 'Đọc'}</button>
        <button class="primary small" data-copy="${b.id}">${p >= b.lines.length ? 'Bản chép' : p ? 'Chép tiếp' : 'Chép'}</button></div></div>`;
    }).join('') : '<p>Chưa tìm thấy. Thử nhập số phẩm hoặc một phần tên.</p>';
    $('#parts').querySelectorAll('[data-read]').forEach(b => b.onclick = () => openReading(b.dataset.read));
    $('#parts').querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { $('#chapters').close(); openBook(b.dataset.copy); });
  }
  $('#findPart').oninput = renderParts;

  function openBook(id) {
    const b = findBook(id);
    if (b && b.work && !isUnlocked(b.work)) return openUnlock(b.work);
    S.book = id; save();
    renderFeatured(); renderBook();
    $('#reader').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function renderBook() {
    let b = book();
    if (b && b.work && !isUnlocked(b.work)) { S.book = null; b = null; }
    $('#reader').hidden = !b; $('#hint').hidden = !!b;
    if (!b) return;
    const n = b.lines.length, p = prog(b.id), done = p >= n;
    $('#list').value = b.id;
    $('#lineCount').textContent = `${Math.min(p, n)} / ${n} dòng đã chép`;
    $('#lineProgress').max = n; $('#lineProgress').value = Math.min(p, n);
    $('#line').textContent = done ? 'Đã chép trọn bài. Tùy hỷ công đức! Gõ “Ghi nhận” để bắt đầu lượt mới.' : b.lines[p];
    $('#line').toggleAttribute('data-finished', done);
    $('#line').style.background = done ? '#f1f6e8' : '';
    $('#download').disabled = !done && !(S.copies[b.id] > 0);
    $('#deleteBook').hidden = !b.custom;
    $('#plainCopy').checked = S.plainCopy;
    $('#copies .goal').value = S.goals['b:' + b.id] || 1;
    $('#copies .note').textContent = n > 1 ? `Chép trọn ${n} dòng của bài này được tính 1 biến.` : 'Mỗi lần chép đúng được tính 1 biến.';
    meter($('#copies'), S.copies[b.id] || 0, S.goals['b:' + b.id] || 1);
    $('#copyEntry').value = ''; $('#proof').hidden = true;
    const at = $('#attribution');
    at.hidden = !b.credit; at.open = false;
    if (b.credit) at.querySelector('.body').innerHTML = `<p>${esc(b.credit)}</p><p>` +
      (b.url ? `<a href="${b.url}" target="_blank" rel="noopener">Phật Giáo VNS</a>` : '') +
      (b.source ? `<a href="${b.source}" target="_blank" rel="noopener">Đối chiếu bản gốc</a>` : '') + '</p>';
    const bb = $('#bookBenefit');
    bb.hidden = !b.work; bb.open = false;
    if (b.work) bb.querySelector('.body').innerHTML = meritHtml(b.work);
    const be = $('#bookExplain');
    be.hidden = !b.explain; be.open = false;
    if (b.explain) be.querySelector('.body').innerHTML = b.explain.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('');
    const nx = b.work && b.work !== 'vulan' && partBook(b.work, b.part + 1);
    const adv = $('#advance');
    adv.hidden = !(done && nx);
    if (nx) { adv.textContent = 'Chép tiếp · ' + nx.title; adv.onclick = () => openBook(nx.id); }
  }

  // so sánh từng từ (LCS) để hiện chỗ thiếu/thừa
  function diff(typed, target, plain) {
    const a = words(plain ? fold(typed) : typed), b0 = target.split(/\s+/).filter(Boolean);
    const b = b0.map(w => words(plain ? fold(w) : w).join(''));
    const m = a.length, n = b.length, L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0; const out = [];
    while (i < m || j < n) {
      if (i < m && j < n && a[i] === b[j]) { out.push(esc(b0[j])); i++; j++; }
      else if (j < n && (i >= m || L[i][j + 1] >= L[i + 1][j])) { if (b[j]) out.push(`<ins>${esc(b0[j])}</ins>`); j++; }
      else { out.push(`<del>${esc(a[i])}</del>`); i++; }
    }
    return out.join(' ');
  }

  $('#copy').onsubmit = e => {
    e.preventDefault();
    const b = book(); if (!b) return;
    const n = b.lines.length, p = prog(b.id);
    if (p >= n) { S.progress[b.id] = 0; save(); renderBook(); return; }
    const v = $('#copyEntry').value, target = b.lines[p], plain = S.plainCopy;
    const clean = s => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/\s+([.,:;!?])/g, '$1').trim();
    const ok = plain ? norm(v, true) === norm(target, true) : clean(v) === clean(target);
    const proof = $('#proof');
    if (!ok) {
      proof.hidden = false; proof.className = 'proof';
      proof.innerHTML = 'Đối chiếu: ' + diff(v, target, plain) +
        (norm(v, plain) === norm(target, plain) ? '<br><small>Chữ đã đúng, chỉ khác dấu câu.</small>' : '');
      return;
    }
    S.progress[b.id] = p + 1;
    let keyNotice = '';
    if (p + 1 >= n) {
      S.copies[b.id] = (S.copies[b.id] || 0) + 1;
      S.copyLifetime = (S.copyLifetime || 0) + 1;
      log('Chép kinh', b.name, `Chép trọn ${n} dòng · biến thứ ${S.copies[b.id]}`);
      awardPractice('b:' + b.id, b.name, S.copies[b.id]);
      if (b.work && workProgress(b.work).completed && !(S.keyedWorks || []).includes(b.work)) {
        S.keyedWorks = S.keyedWorks || [];
        S.keyedWorks.push(b.work);
        S.keys = (S.keys || 0) + 1;
        log('Công đức', 'Hoàn thiện 100% ' + WORKS[b.work], '+1 Chìa khóa công đức');
        keyNotice = ` Hoàn thiện 100% ${WORKS[b.work]} · +1 Chìa khóa công đức!`;
      }
      bell(true);
    } else bell();
    save(); renderBook();
    proof.hidden = false; proof.className = 'proof correct';
    proof.textContent = (p + 1 >= n ? '✓ Viên mãn một biến chép kinh.' : '✓ Đúng. Mời chép dòng tiếp theo.') + keyNotice;
    $('#copyEntry').focus();
  };
  $('#copyEntry').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#copy').requestSubmit(); }
  });
  $('#list').onchange = e => openBook(e.target.value);
  $('#plainCopy').onchange = e => { S.plainCopy = e.target.checked; save(); };
  $('#copies .goal').onchange = e => { S.goals['b:' + S.book] = +e.target.value; save(); renderBook(); };
  $('#dedicateBook').onclick = () => openDedication(`${book().name} · ${S.copies[S.book] || 0} biến`);
  $('#download').onclick = () => {
    const b = book();
    const who = S.userName ? `Người chép: ${S.userName}\n` : '';
    const text = `${b.name}\n${who}Chép ngày ${new Date().toLocaleDateString('vi-VN')}\n\n${b.lines.join('\n')}\n\nNguyện đem công đức này hướng về khắp tất cả.\n`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = fold(b.name).replace(/\s+/g, '-') + '.txt'; a.click();
  };
  $('#deleteBook').onclick = () => {
    if (!confirm('Xóa bài này khỏi thiết bị?')) return;
    S.custom = S.custom.filter(b => b.id !== S.book); S.book = null; save(); renderFeatured(); renderBook();
  };

  /* Thêm bài */
  $('#addBook').onclick = () => { $('#newbook').reset(); $('#add').showModal(); };
  $('#newbook').onsubmit = e => {
    const name = $('#nameBook').value.trim();
    const lines = $('#bodyBook').value.split('\n').map(s => s.trim()).filter(Boolean);
    if (!name || !lines.length) { e.preventDefault(); return; }
    const id = 'c' + Date.now();
    S.custom.push({ id, name, lines, custom: true, sub: `Bài tự thêm · ${lines.length} dòng` });
    save(); openBook(id);
  };

  /* Đọc toàn bài */
  const reading = $('#reading');
  const speakBtn = $('#speakAll');
  let readId;
  function openReading(id) {
    stopSpeak(); endRead();
    const b = findBook(id); readId = id;
    const w = b.work, word = w === 'vulan' ? 'Bài' : 'Phẩm';
    $('#series').textContent = w ? SUTRAS[w].name : '';
    $('#readingTitle').textContent = w ? b.title : b.name;
    $('#translator').textContent = b.credit ? 'Dịch: ' + b.credit : '';
    const re = $('#readingExplain');
    re.hidden = !b.explain; re.open = true;
    if (b.explain) re.querySelector('.body').innerHTML = b.explain.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('');
    $('#passage').innerHTML = b.lines.map(l => `<p>${esc(l)}</p>`).join('');
    $('#reference').innerHTML = (b.url ? `<a href="${b.url}" target="_blank" rel="noopener">Phật Giáo VNS</a> · ` : '') +
      (b.source ? `<a href="${b.source}" target="_blank" rel="noopener">Đối chiếu bản gốc</a>` : '');
    $('#pages').style.fontSize = S.font + 'px';
    const prev = w && partBook(w, b.part - 1), next = w && partBook(w, b.part + 1);
    $('#prevPart').hidden = !prev; $('#nextPart').hidden = !next;
    $('#prevPart').textContent = '‹ ' + word + ' trước'; $('#nextPart').textContent = word + ' sau ›';
    $('#prevPart').onclick = () => openReading(prev.id);
    $('#nextPart').onclick = () => openReading(next.id);
    $('.bottomBar').hidden = !w;
    if (!reading.open) reading.showModal();
    $('#pages').scrollTop = S.pos[id] || 0;
  }
  $('#readAll').onclick = () => openReading(S.book);
  let posT;
  $('#pages').addEventListener('scroll', () => {
    clearTimeout(posT);
    posT = setTimeout(() => { if (readId) { S.pos[readId] = Math.round($('#pages').scrollTop); save(); } }, 300);
  });
  $('#toTop').onclick = () => $('#pages').scrollTo({ top: 0, behavior: 'smooth' });
  $('#smaller').onclick = () => { S.font = Math.max(16, S.font - 2); $('#pages').style.fontSize = S.font + 'px'; save(); };
  $('#bigger').onclick = () => { S.font = Math.min(36, S.font + 2); $('#pages').style.fontSize = S.font + 'px'; save(); };
  $('#writeNow').onclick = () => { reading.close(); if ($('#chapters').open) $('#chapters').close(); openBook(readId); $('#copyEntry').focus(); };
  speakBtn.onclick = () => {
    if (session && session.btn === speakBtn) {
      if (session.paused) { session.paused = false; speakBtn.textContent = 'Tạm dừng'; playChunk(); }
      else { speechRun++; session.paused = true; cancelAudio(); speakBtn.textContent = 'Tiếp tục'; $('#voiceInfo').textContent = 'Tạm dừng · Tiếp tục từ cụm đang đọc.'; }
      return;
    }
    const ps = [...$('#passage').children], top = $('#pages').getBoundingClientRect().top;
    const start = Math.max(0, ps.findIndex(n => n.getBoundingClientRect().bottom > top));
    startSpeech(speakBtn, $('#voiceInfo'), groupSpeech(ps.slice(start)), endRead);
  };
  function endRead() {
    speakBtn.textContent = 'Nghe đọc'; $('#stopAll').hidden = true;
    $('#passage').querySelectorAll('.speaking').forEach(p => p.classList.remove('speaking'));
    $('#voiceInfo').textContent = 'Đọc trọn bài bằng giọng Hoài My.';
  }
  $('#stopAll').onclick = () => { stopSpeak(); endRead(); };
  reading.addEventListener('close', () => { stopSpeak(); endRead(); });

  /* ---------- Văn khấn ---------- */
  let vkCat = 'all', curVK = null;
  function vkTextLines(item) {
    return item.lines.map(l => l.replace(/\{NAME\}/g, '…'));
  }
  function renderVanKhan() {
    const q = fold(($('#vkSearch').value || '').trim().toLowerCase());
    const rows = (typeof VAN_KHAN !== 'undefined' ? VAN_KHAN : []).filter(v =>
      (vkCat === 'all' || v.cat === vkCat) &&
      (!q || fold((v.title + ' ' + v.when).toLowerCase()).includes(q))
    );
    $('#vkList').innerHTML = rows.length ? rows.map(v =>
      `<button type="button" class="vkCard" data-vk="${v.id}"><b>${esc(v.title)}</b><small>${esc(v.when)}</small></button>`).join('')
      : '<p class="hint">Chưa tìm thấy bài văn khấn phù hợp.</p>';
    $('#vkList').querySelectorAll('[data-vk]').forEach(b => b.onclick = () => {
      const item = VAN_KHAN.find(x => x.id === b.dataset.vk);
      if (item) openVK(item);
    });
  }
  function openVK(item) {
    stopSpeak();
    curVK = item;
    $('#vkWhen').textContent = item.when;
    $('#vkTitle').textContent = item.title;
    $('#vkOfferings').textContent = 'Lễ vật gợi ý: ' + item.offerings;
    $('#vkBody').innerHTML = vkTextLines(item).map(l => `<p>${esc(l)}</p>`).join('');
    $('#vkPages').style.fontSize = S.font + 'px';
    $('#vkPages').scrollTop = 0;
    $('#vkAudioInfo').textContent = '';
    $('#vkCopy').textContent = 'Sao chép';
    $('#vkModal').showModal();
  }
  $('#vkCats').querySelectorAll('.vkCat').forEach(b => b.onclick = () => {
    vkCat = b.dataset.cat;
    $('#vkCats').querySelectorAll('.vkCat').forEach(x => x.classList.toggle('active', x === b));
    renderVanKhan();
  });
  $('#vkSearch').oninput = renderVanKhan;
  $('#vkSmaller').onclick = () => { S.font = Math.max(16, S.font - 2); $('#vkPages').style.fontSize = S.font + 'px'; save(); };
  $('#vkBigger').onclick = () => { S.font = Math.min(36, S.font + 2); $('#vkPages').style.fontSize = S.font + 'px'; save(); };
  $('#vkCopy').onclick = async () => {
    if (!curVK) return;
    const txt = curVK.title + '\n\n' + vkTextLines(curVK).join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      $('#vkCopy').textContent = '✓ Đã sao chép';
      setTimeout(() => { if ($('#vkModal').open) $('#vkCopy').textContent = 'Sao chép'; }, 1800);
    } catch {}
  };
  $('#vkSpeak').onclick = () => {
    const ps = [...$('#vkBody').children];
    startSpeech($('#vkSpeak'), $('#vkAudioInfo'), groupSpeech(ps), () => {
      $('#vkBody').querySelectorAll('.speaking').forEach(p => p.classList.remove('speaking'));
    });
  };
  $('#vkModal').addEventListener('close', stopSpeak);

  /* ---------- Tịnh Độ & Hộ niệm ---------- */
  let tdCat = 'all';
  function renderTinhDo() {
    const rows = (typeof TINH_DO_DOCS !== 'undefined' ? TINH_DO_DOCS : []).filter(d => tdCat === 'all' || d.cat === tdCat);
    $('#tdList').innerHTML = rows.map(d =>
      `<button type="button" class="vkCard" data-td="${d.id}"><b>${esc(d.title)}</b><small>${esc(d.sub)}</small></button>`).join('');
    $('#tdList').querySelectorAll('[data-td]').forEach(b => b.onclick = () => {
      const item = TINH_DO_DOCS.find(x => x.id === b.dataset.td);
      if (!item) return;
      stopSpeak();
      curVK = {
        title: item.title,
        lines: item.sections.flatMap(s => [s.h, ...s.p.split('\n')])
      };
      $('#vkWhen').textContent = 'Tài liệu tham khảo · Pháp môn Tịnh Độ';
      $('#vkTitle').textContent = item.title;
      $('#vkOfferings').textContent = item.sub;
      $('#vkBody').innerHTML = item.sections.map(s =>
        `<h3>${esc(s.h)}</h3>` + s.p.split('\n').map(l => `<p>${esc(l)}</p>`).join('')
      ).join('');
      $('#vkPages').style.fontSize = S.font + 'px';
      $('#vkPages').scrollTop = 0;
      $('#vkAudioInfo').textContent = '';
      $('#vkCopy').textContent = 'Sao chép';
      $('#vkModal').showModal();
    });
  }
  $('#tdCats').querySelectorAll('.vkCat').forEach(b => b.onclick = () => {
    tdCat = b.dataset.cat;
    $('#tdCats').querySelectorAll('.vkCat').forEach(x => x.classList.toggle('active', x === b));
    renderTinhDo();
  });
  function renderHNLookup() {
    const p = HN_PROVINCES.find(x => x.id === $('#hnProv').value) || HN_PROVINCES[0];
    const dist = $('#hnDist').value || p.districts[0] || '';
    const pid = p.parent || p.id;
    const distKey = dist.replace(/^(TP\.|Quận|Thị xã|Phường|Xã)\s+/i, '').toLowerCase();
    const list = (typeof BHN_LIST !== 'undefined' ? BHN_LIST : []).filter(x => x.p === pid);
    list.sort((a, b) => {
      const am = distKey && (a.a + ' ' + a.n).toLowerCase().includes(distKey) ? 0 : 1;
      const bm = distKey && (b.a + ' ' + b.n).toLowerCase().includes(distKey) ? 0 : 1;
      return am - bm;
    });
    const bhnHtml = list.map(b => {
      const tel = b.t.replace(/[^0-9+]/g, '');
      return `<div class="hnRow"><div><b>${esc(b.n)}</b><small>${esc(b.l)} · ${esc(b.a)}</small></div>` +
        `<div class="hnActions"><a class="primary small" href="tel:${esc(tel)}">Gọi ${esc(b.t)}</a></div></div>`;
    }).join('');
    const offices = p.offices.length ? p.offices : [HN_FALLBACK[p.region]];
    const officeHtml = offices.map(o =>
      `<div class="hnRow"><div><b>${esc(o.title)}</b><small>${esc(o.addr)}</small></div>` +
      `<div class="hnActions"><a class="ghost small" href="tel:${esc(o.phone.replace(/\s+/g, ''))}">Gọi ${esc(o.phone)}</a></div></div>`
    ).join('');
    $('#hnResult').innerHTML = bhnHtml + officeHtml;
  }
  function fillHNDistricts(provId) {
    const p = HN_PROVINCES.find(x => x.id === provId) || HN_PROVINCES[0];
    $('#hnDist').innerHTML = p.districts.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
    $('#hnDist').value = p.districts[0] || '';
    renderHNLookup();
  }
  function initHNLookup() {
    $('#hnProv').innerHTML = HN_PROVINCES.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
    $('#hnProv').onchange = () => fillHNDistricts($('#hnProv').value);
    $('#hnDist').onchange = renderHNLookup;
    fillHNDistricts(HN_PROVINCES[0].id);
  }

  /* ---------- Công đức, điểm danh & chứng nhận ---------- */
  const CERT_STEP = 10800;
  function dayKey(d = new Date()) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function calcStreak() {
    const set = new Set(S.checkins);
    let streak = 0;
    const d = new Date();
    if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
    while (set.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    return streak;
  }
  function awardPractice(itemId, itemName, newTotal) {
    const k = dayKey();
    S.daily[k] = (S.daily[k] || 0) + 1;
    let notice = '';
    if (S.daily[k] >= 108 && !S.dailyReward[k]) {
      S.dailyReward[k] = true;
      S.points = (S.points || 0) + 108;
      log('Công đức', 'Hoàn thành 108 biến hôm nay', '+108 điểm công đức');
      bell(true);
      notice = 'Đủ 108 biến hôm nay · +108 điểm công đức!';
    }
    const milestones = Math.floor(newTotal / CERT_STEP);
    for (let m = 1; m <= milestones; m++) {
      const target = m * CERT_STEP;
      if (!S.certs.some(c => c.itemId === itemId && c.milestone === target)) {
        S.certs.push({ id: 'cert-' + Date.now() + '-' + m, itemId, name: itemName, milestone: target, date: Date.now() });
        S.points = (S.points || 0) + 500;
        log('Chứng nhận', itemName, `Đạt ${target.toLocaleString('vi-VN')} biến · +500 điểm`);
        bell(true);
        notice = `Nhận Giấy chứng nhận công đức: ${itemName} (${target.toLocaleString('vi-VN')} biến)!`;
      }
    }
    return notice;
  }
  function renderMerit() {
    const today = dayKey(), checked = S.checkins.includes(today), streak = calcStreak();
    const todayCount = S.daily[today] || 0, gotDaily = !!S.dailyReward[today];
    $('#meritStats').className = 'stats four';
    $('#meritStats').innerHTML =
      `<div><b>${(S.points || 0).toLocaleString('vi-VN')}</b><small>điểm công đức</small></div>` +
      `<div><b>${S.keys || 0}</b><small>chìa khóa mở kinh</small></div>` +
      `<div><b>${streak}</b><small>ngày điểm danh</small></div>` +
      `<div><b>${S.certs.length}</b><small>giấy chứng nhận</small></div>`;
    const btn = $('#checkinBtn');
    btn.disabled = checked;
    btn.textContent = checked ? '✓ Đã điểm danh hôm nay' : 'Điểm danh (+10)';
    $('#checkinInfo').textContent = checked
      ? `Hôm nay (${new Date().toLocaleDateString('vi-VN')}) bạn đã điểm danh. Chuỗi hiện tại: ${streak} ngày.`
      : 'Điểm danh mỗi ngày để nhận +10 điểm công đức và duy trì chuỗi tu tập.';
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = dayKey(d), on = S.checkins.includes(k);
      const lbl = i === 0 ? 'Nay' : d.toLocaleDateString('vi-VN', { weekday: 'short' });
      week.push(`<div class="dayDot${on ? ' on' : ''}"><span>${lbl}</span><b>${on ? '✓' : d.getDate()}</b></div>`);
    }
    $('#weekStreak').innerHTML = week.join('');
    $('#dailyProgress').value = Math.min(todayCount, 108);
    $('#dailyStatus').textContent = `${todayCount} / 108 biến chú hoặc kinh hôm nay · Đủ 108 biến nhận +108 điểm công đức.`;
    const badge = $('#dailyRewardBadge');
    badge.className = 'badge' + (gotDaily ? ' ok' : '');
    badge.textContent = gotDaily ? '✓ Đã nhận +108 điểm' : 'Chưa đạt';

    $('#certList').innerHTML = S.certs.length ? S.certs.slice().reverse().map(c =>
      `<div class="certCard"><b>${esc(c.name)}</b><small>Hoàn thành ${c.milestone.toLocaleString('vi-VN')} biến · ${new Date(c.date).toLocaleDateString('vi-VN')}</small>` +
      `<button class="ghost small" data-cert="${c.id}">Xem chứng nhận</button></div>`).join('')
      : `<div class="certSampleWrap">
          <div class="certPaper mini" id="sampleCard" title="Bấm để xem mẫu lớn">
            <span class="sampleTag">MẪU CHỨNG NHẬN</span>
            <svg class="certLotus"><use href="#lotus"/></svg>
            <p class="certOrg">TĨNH TÂM · ẤN TỐNG &amp; HÀNH TRÌ</p>
            <h3 class="certTitle">GIẤY CHỨNG NHẬN CÔNG ĐỨC</h3>
            <p class="certHolder">${esc(S.userName ? 'Phật tử / Hành giả: ' + S.userName : 'Phật tử / Hành giả: (Tên của bạn)')}</p>
            <p class="certName">A Di Đà Phật</p>
            <p class="certDesc">Đã hoàn thành viên mãn 10.800 biến (100 vòng tràng hạt)</p>
            <div class="certFoot"><span>Ngày cấp: ${new Date().toLocaleDateString('vi-VN')}</span><span class="seal">TĨNH TÂM</span></div>
          </div>
          <div class="certEmpty">Chưa có giấy chứng nhận nào. Hoàn thành mỗi 10.800 biến (100 vòng × 108) của một câu chú hoặc bài kinh bất kỳ để nhận giấy chứng nhận chính thức như mẫu trên.</div>
        </div>`;
    const sc = $('#sampleCard');
    if (sc) sc.onclick = () => openSampleCert();
    $('#certList').querySelectorAll('[data-cert]').forEach(b => b.onclick = () => {
      const c = S.certs.find(x => x.id === b.dataset.cert);
      if (c) openCert(c);
    });

    const items = CHANTS.map(c => ({ name: c.name, val: S.counts[c.id] || 0 }))
      .concat(allBooks().filter(b => (S.copies[b.id] || 0) > 0).map(b => ({ name: b.name, val: S.copies[b.id] || 0 })));
    items.sort((a, b) => b.val - a.val);
    $('#milestoneList').innerHTML = items.slice(0, 12).map(it => {
      const nextTarget = (Math.floor(it.val / CERT_STEP) + 1) * CERT_STEP;
      const curInStep = it.val % CERT_STEP;
      return `<div class="msRow"><div class="msTop"><b>${esc(it.name)}</b><span>${it.val.toLocaleString('vi-VN')} / ${nextTarget.toLocaleString('vi-VN')} biến</span></div>` +
        `<progress max="${CERT_STEP}" value="${curInStep}"></progress></div>`;
    }).join('');
  }
  $('#checkinBtn').onclick = () => {
    const k = dayKey();
    if (S.checkins.includes(k)) return;
    S.checkins.push(k);
    S.points = (S.points || 0) + 10;
    log('Điểm danh', 'Điểm danh hằng ngày', '+10 điểm công đức');
    bell(); save(); renderMerit();
  };

  let activeCert = null;
  function holderText() {
    return S.userName ? 'Phật tử / Hành giả: ' + S.userName : 'Kính tặng: Quý Phật tử / Hành giả';
  }
  function openCert(c, isSample = false) {
    activeCert = isSample ? null : c;
    $('#certHolder').textContent = holderText();
    $('#certItemName').textContent = c.name;
    $('#certDesc').textContent = `Đã hoàn thành viên mãn ${c.milestone.toLocaleString('vi-VN')} biến (${c.milestone / 108} vòng tràng hạt)`;
    $('#certDate').textContent = 'Ngày cấp: ' + new Date(c.date).toLocaleDateString('vi-VN');
    const dl = $('#downloadCert');
    dl.disabled = isSample;
    dl.textContent = isSample ? 'Bản mẫu · Đạt 10.800 biến để tải' : 'Tải ảnh chứng nhận (.png)';
    $('#certModal').showModal();
  }
  function openSampleCert() {
    openCert({ name: 'A Di Đà Phật (Bản mẫu)', milestone: 10800, date: Date.now() }, true);
  }
  $('#previewCert').onclick = openSampleCert;
  $('#downloadCert').onclick = () => {
    if (!activeCert) return;
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 800;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(600, 340, 40, 600, 340, 650);
    g.addColorStop(0, '#fffef9'); g.addColorStop(1, '#f4ebd4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 800);
    ctx.strokeStyle = '#bfa266'; ctx.lineWidth = 8; ctx.strokeRect(36, 36, 1128, 728);
    ctx.lineWidth = 2; ctx.strokeRect(50, 50, 1100, 700);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7e6b44'; ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('TĨNH TÂM · ẤN TỐNG & HÀNH TRÌ', 600, 130);
    ctx.fillStyle = '#8c6222'; ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('GIẤY CHỨNG NHẬN CÔNG ĐỨC', 600, 205);
    ctx.fillStyle = '#516c63'; ctx.font = '24px Georgia, serif';
    ctx.fillText('Trân trọng ghi nhận tâm thành tinh tấn trì tụng và biên chép', 600, 265);
    ctx.fillStyle = '#265749'; ctx.font = 'italic bold 30px Georgia, serif';
    ctx.fillText(holderText(), 600, 330);
    ctx.fillStyle = '#1b4338'; ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(activeCert.name, 600, 405);
    ctx.fillStyle = '#36594f'; ctx.font = '26px Georgia, serif';
    ctx.fillText(`Đã hoàn thành viên mãn ${activeCert.milestone.toLocaleString('vi-VN')} biến (${activeCert.milestone / 108} vòng tràng hạt)`, 600, 475);
    ctx.textAlign = 'left'; ctx.fillStyle = '#637970'; ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Ngày cấp: ' + new Date(activeCert.date).toLocaleDateString('vi-VN'), 110, 660);
    ctx.save(); ctx.translate(1010, 645); ctx.rotate(-0.1);
    ctx.strokeStyle = '#b14034'; ctx.lineWidth = 4; ctx.strokeRect(-72, -28, 144, 56);
    ctx.fillStyle = '#b14034'; ctx.font = 'bold 22px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('TĨNH TÂM', 0, 8); ctx.restore();
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = 'chung-nhan-cong-duc-' + fold(activeCert.name).replace(/\s+/g, '-') + '.png';
    a.click();
  };

  /* ---------- Nhật ký ---------- */
  function log(type, name, detail) {
    S.journal.unshift({ t: Date.now(), type, name, detail });
    S.journal = S.journal.slice(0, 500); save();
  }
  function renderJournal() {
    const chants = S.lifetime || 0;
    const copies = S.copyLifetime || 0;
    const days = new Set(S.journal.map(j => new Date(j.t).toDateString())).size;
    $('#stats').innerHTML = `<div><b>${chants}</b><small>biến trì niệm</small></div><div><b>${copies}</b><small>biến chép kinh</small></div><div><b>${days}</b><small>ngày thực hành</small></div>`;
    $('#log').innerHTML = S.journal.length ? S.journal.map(j =>
      `<li><div><b>${esc(j.type)}</b> · ${esc(j.name)}<br><small>${esc(j.detail)}</small></div><small>${new Date(j.t).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}</small></li>`).join('')
      : '<li class="empty">Chưa có lượt thực hành nào.</li>';
  }
  $('#clearJournal').onclick = () => { if (confirm('Xóa toàn bộ nhật ký?')) { S.journal = []; save(); renderJournal(); } };

  /* ---------- Cài đặt, giao diện & chuông ---------- */
  function renderTheme() {
    const t = S.theme || (S.dark ? 'dark' : 'day');
    S.theme = t;
    S.dark = (t === 'dark' || t === 'indigo' || t === 'obsidian');
    document.body.dataset.theme = t;
    document.body.classList.toggle('dark', S.dark);
    if ($('#themeSelect')) $('#themeSelect').value = t;
    if (window.paintLake) window.paintLake();
  }
  $('#themeSelect').onchange = e => { S.theme = e.target.value; save(); renderTheme(); };

  function renderBell() {
    const b = $('#bell'); b.classList.toggle('on', S.bell);
    const t = S.bell ? 'Tắt tiếng chuông' : 'Bật tiếng chuông';
    b.title = t; b.setAttribute('aria-label', t);
  }
  $('#bell').onclick = () => { S.bell = !S.bell; save(); renderBell(); bell(); };
  function setUserName(v) {
    S.userName = v.trim();
    if ($('#practitioner').value !== v) $('#practitioner').value = v;
    if ($('#userName').value !== v) $('#userName').value = v;
    save();
    const sh = $('#sampleCard .certHolder');
    if (sh) sh.textContent = S.userName ? 'Phật tử / Hành giả: ' + S.userName : 'Phật tử / Hành giả: (Tên của bạn)';
  }
  $('#practitioner').oninput = e => setUserName(e.target.value);
  $('#userName').oninput = e => setUserName(e.target.value);

  const APP_ICONS = [
    { id: '1', src: 'icon-1.png', label: 'Ảnh Phật 1' },
    { id: '2', src: 'icon-2.png', label: 'Ảnh Phật 2' },
    { id: '3', src: 'icon-3.png', label: 'Ảnh Phật 3' },
    { id: '4', src: 'icon-4.png', label: 'Ảnh Phật 4' },
    { id: '5', src: 'icon-5.png', label: 'Ảnh Phật 5' },
    { id: 'lotus', src: 'icon-lotus.png', label: 'Hoa sen' }
  ];
  function applyAppIcon(idx) {
    const key = String(idx || '1');
    const chosen = APP_ICONS.find(x => x.id === key) || APP_ICONS[0];
    const apple = document.querySelector('link[rel="apple-touch-icon"]');
    if (apple) apple.href = chosen.src;
    if ($('#appIconThumbs')) {
      $('#appIconThumbs').innerHTML = APP_ICONS.map(ic =>
        `<button type="button" class="${ic.id === chosen.id ? 'active' : ''}" data-appicon="${ic.id}" title="${ic.label}" aria-label="${ic.label}"><img src="${ic.src}" alt="${ic.label}"></button>`
      ).join('');
      $('#appIconThumbs').querySelectorAll('button').forEach(b => b.onclick = () => {
        S.appIcon = b.dataset.appicon; save(); applyAppIcon(S.appIcon);
      });
    }
  }
  applyAppIcon(S.appIcon || 1);
  $('#openPrefs').onclick = () => { $('#userName').value = S.userName || ''; $('#auto').checked = S.auto; $('#large').checked = S.large; $('#showBuddha').checked = S.showBuddha !== false; applyAppIcon(S.appIcon || 1); $('#prefs').showModal(); $('#userName').blur(); $('#prefs .primary').focus(); };
  $('#auto').onchange = e => { S.auto = e.target.checked; save(); };
  $('#large').onchange = e => { S.large = e.target.checked; document.body.classList.toggle('large', S.large); save(); };
  $('#showBuddha').onchange = e => { S.showBuddha = e.target.checked; $('#buddhaArea').hidden = !S.showBuddha; save(); };

  const BUDDHA_IMGS = [
    ['buddha-1.jpg', 'Đức Phật Thích Ca · Tịnh Độ Ánh Sen'],
    ['buddha-2.jpg', 'Phật A Di Đà · Hào Quang Vàng Dịu'],
    ['buddha-3.jpg', 'Quán Thế Âm Bồ Tát · Tịnh Bình Cam Lồ'],
    ['buddha-4.jpg', 'Phật Dược Sư · Lưu Ly Thanh Tịnh'],
    ['buddha-5.jpg', 'Tôn Tượng Ngọc Trắng · Thiền Định']
  ];
  function renderBuddha() {
    $('#buddhaArea').hidden = S.showBuddha === false;
    const cur = BUDDHA_IMGS.some(x => x[0] === S.buddhaImg) ? S.buddhaImg : 'buddha-1.jpg';
    const item = BUDDHA_IMGS.find(x => x[0] === cur);
    $('#buddhaImg').src = cur;
    $('#buddhaImg').alt = item[1];
    $('#buddhaImg').title = item[1];
    $('#buddhaThumbs').innerHTML = BUDDHA_IMGS.map(([src, label]) =>
      `<button type="button" class="${src === cur ? 'active' : ''}" data-src="${src}" title="${esc(label)}" aria-label="${esc(label)}"><img src="${src}" alt=""></button>`).join('');
    $('#buddhaThumbs').querySelectorAll('button').forEach(b => b.onclick = () => {
      S.buddhaImg = b.dataset.src; save(); renderBuddha();
    });
  }
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- Tài khoản & Đồng bộ (Backend SQLite + Local trên GitHub Pages) ---------- */
  const ACCTS_KEY = 'tinhtam.accounts.v1', SESS_KEY = 'tinhtam.session.v1';
  let googleClientId = '', gsiLoaded = false, hasBackend = false;
  const loadAccts = () => JSON.parse(localStorage.getItem(ACCTS_KEY) || '{}');
  const saveAccts = a => localStorage.setItem(ACCTS_KEY, JSON.stringify(a));
  async function hashPass(p) {
    if (window.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tt:' + p));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent('tt:' + p)));
  }
  function renderAccountUI() {
    const btn = $('#accountBtn');
    if (currentUser) {
      btn.innerHTML = (currentUser.picture ? `<img src="${esc(currentUser.picture)}" alt="">` : '') +
        `<span>${esc(currentUser.name.split(' ')[0])}</span>`;
      btn.title = `Tài khoản: ${currentUser.email}`;
      $('#authLoggedOut').hidden = true;
      $('#authLoggedIn').hidden = false;
      $('#authAvatar').src = currentUser.picture || '';
      $('#authAvatar').hidden = !currentUser.picture;
      $('#authName').textContent = currentUser.name;
      $('#authEmail').textContent = currentUser.email;
    } else {
      btn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>Khách</span>';
      btn.title = 'Tài khoản khách (lưu cục bộ trên trình duyệt)';
      $('#authLoggedOut').hidden = false;
      $('#authLoggedIn').hidden = true;
      $('#gSetupBox').hidden = !hasBackend || !!googleClientId;
    }
  }
  function applyCloudData(cloud, merge) {
    if (!cloud || typeof cloud !== 'object') return;
    if (!merge) {
      Object.assign(S, cloud);
    } else {
      for (const k of Object.keys(cloud.counts || {})) S.counts[k] = Math.max(S.counts[k] || 0, cloud.counts[k] || 0);
      for (const k of Object.keys(cloud.copies || {})) S.copies[k] = Math.max(S.copies[k] || 0, cloud.copies[k] || 0);
      for (const k of Object.keys(cloud.daily || {})) S.daily[k] = Math.max(S.daily[k] || 0, cloud.daily[k] || 0);
      Object.assign(S.dailyReward, cloud.dailyReward || {});
      S.checkins = [...new Set([...(S.checkins || []), ...(cloud.checkins || [])])].sort();
      S.unlocked = [...new Set([...(S.unlocked || ['voluongtho']), ...(cloud.unlocked || [])])];
      S.keyedWorks = [...new Set([...(S.keyedWorks || []), ...(cloud.keyedWorks || [])])];
      S.loginKeyUsers = [...new Set([...(S.loginKeyUsers || []), ...(cloud.loginKeyUsers || [])])];
      S.keys = Math.max(S.keys || 0, cloud.keys || 0);
      S.points = Math.max(S.points || 0, cloud.points || 0);
      S.lifetime = Math.max(S.lifetime || 0, cloud.lifetime || 0);
      S.copyLifetime = Math.max(S.copyLifetime || 0, cloud.copyLifetime || 0);
      const certIds = new Set((S.certs || []).map(c => c.itemId + ':' + c.milestone));
      (cloud.certs || []).forEach(c => { if (!certIds.has(c.itemId + ':' + c.milestone)) S.certs.push(c); });
      const seenLog = new Set((S.journal || []).map(j => j.t + j.type + j.name));
      (cloud.journal || []).forEach(j => { if (!seenLog.has(j.t + j.type + j.name)) S.journal.push(j); });
      S.journal.sort((a, b) => b.t - a.t);
      S.journal = S.journal.slice(0, 500);
      if (!S.userName && cloud.userName) S.userName = cloud.userName;
    }
    localStorage.setItem(KEY, JSON.stringify(S));
    $('#practitioner').value = S.userName || ''; $('#userName').value = S.userName || '';
    document.body.classList.toggle('large', S.large);
    renderTheme(); renderBell(); renderChant(); renderFeatured(); renderBook(); renderMerit(); renderJournal();
  }
  async function syncToCloud(manual) {
    if (!currentUser) return;
    if (currentUser.local) {
      const accts = loadAccts();
      if (accts[currentUser.id]) {
        accts[currentUser.id].data = JSON.parse(JSON.stringify(S));
        accts[currentUser.id].updatedAt = Math.floor(Date.now() / 1000);
        saveAccts(accts);
      }
      const t = new Date().toLocaleTimeString('vi-VN');
      $('#syncStatus').textContent = `Đã lưu vào tài khoản trên trình duyệt lúc ${t}.`;
      if (manual) { $('#authMsg').textContent = '✓ Đã lưu dữ liệu tài khoản.'; $('#authMsg').className = 'msg'; }
      return;
    }
    try {
      const res = await fetch('/api/sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: S })
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Lỗi đồng bộ');
      const t = new Date((j.updatedAt || Date.now() / 1000) * 1000).toLocaleTimeString('vi-VN');
      $('#syncStatus').textContent = `Đã đồng bộ lên máy chủ lúc ${t}.`;
      if (manual) { $('#authMsg').textContent = '✓ Đã đồng bộ dữ liệu thành công.'; $('#authMsg').className = 'msg'; }
    } catch (e) {
      $('#syncStatus').textContent = 'Đồng bộ tạm gián đoạn (dữ liệu vẫn lưu trên máy).';
      if (manual) { $('#authMsg').textContent = e.message; $('#authMsg').className = 'msg err'; }
    }
  }
  function grantWelcomeKey(user) {
    if (!user?.id) return false;
    S.loginKeyUsers = S.loginKeyUsers || [];
    if (S.loginKeyUsers.includes(user.id)) return false;
    S.loginKeyUsers.push(user.id);
    S.keys = (S.keys || 0) + 1;
    log('Quà tặng', 'Tạo tài khoản ' + user.name, '+1 Chìa khóa mở kinh');
    localStorage.setItem(KEY, JSON.stringify(S));
    renderFeatured(); renderMerit();
    return true;
  }
  async function handleGoogleCredential(resp) {
    $('#authMsg').textContent = 'Đang xác thực tài khoản Google…'; $('#authMsg').className = 'msg';
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: resp.credential })
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Đăng nhập thất bại');
      currentUser = j.user;
      if (!S.userName && currentUser.name) S.userName = currentUser.name;
      applyCloudData(j.data, true);
      const gotGift = grantWelcomeKey(currentUser);
      await syncToCloud(false);
      renderAccountUI();
      $('#authMsg').textContent = `✓ Xin chào ${currentUser.name}.` + (gotGift ? ' Tặng +1 Chìa khóa mở kinh!' : ' Dữ liệu đã được đồng bộ.');
    } catch (e) {
      $('#authMsg').textContent = e.message; $('#authMsg').className = 'msg err';
    }
  }
  function mountGoogleButton() {
    if (!googleClientId || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({ client_id: googleClientId, callback: handleGoogleCredential });
    $('#gSignInBtn').innerHTML = '';
    window.google.accounts.id.renderButton($('#gSignInBtn'), { theme: S.dark ? 'filled_black' : 'outline', size: 'large', text: 'continue_with', locale: 'vi' });
  }
  function ensureGsi() {
    if (!googleClientId) return;
    if (window.google?.accounts?.id) return mountGoogleButton();
    if (gsiLoaded) return;
    gsiLoaded = true;
    const sc = document.createElement('script');
    sc.src = 'https://accounts.google.com/gsi/client';
    sc.async = true;
    sc.onload = mountGoogleButton;
    document.head.appendChild(sc);
  }
  async function initAuth() {
    try {
      const [cfgRes, meRes] = await Promise.all([fetch('/api/auth/config'), fetch('/api/auth/me')]);
      if (cfgRes.ok && meRes.ok) {
        hasBackend = true;
        const cfg = await cfgRes.json(), me = await meRes.json();
        googleClientId = cfg.googleClientId || '';
        if (me.user) {
          currentUser = me.user;
          if (me.data) applyCloudData(me.data, true);
          if (grantWelcomeKey(currentUser)) syncToCloud(false);
          if (me.updatedAt) $('#syncStatus').textContent = 'Đã đồng bộ lần cuối lúc ' + new Date(me.updatedAt * 1000).toLocaleString('vi-VN');
        } else ensureGsi();
      }
    } catch {}
    if (!currentUser) {
      const sid = localStorage.getItem(SESS_KEY);
      const accts = loadAccts();
      if (sid && accts[sid]) {
        const a = accts[sid];
        currentUser = { id: sid, email: a.email, name: a.name, picture: '', local: true };
        if (a.data) applyCloudData(a.data, true);
        if (a.updatedAt) $('#syncStatus').textContent = 'Đã lưu lần cuối lúc ' + new Date(a.updatedAt * 1000).toLocaleString('vi-VN');
      }
    }
    renderAccountUI();
  }
  $('#localRegBtn').onclick = async () => {
    const email = $('#localEmail').value.trim().toLowerCase();
    const name = $('#localName').value.trim() || email.split('@')[0];
    const pass = $('#localPass').value;
    if (!email || pass.length < 4) { $('#authMsg').textContent = 'Vui lòng nhập email/tên đăng nhập và mật khẩu tối thiểu 4 ký tự.'; $('#authMsg').className = 'msg err'; return; }
    const accts = loadAccts();
    const id = 'local:' + email;
    if (accts[id]) { $('#authMsg').textContent = 'Tài khoản này đã tồn tại. Hãy bấm Đăng nhập.'; $('#authMsg').className = 'msg err'; return; }
    const hash = await hashPass(pass);
    accts[id] = { email, name, hash, data: null, updatedAt: Math.floor(Date.now() / 1000) };
    saveAccts(accts);
    localStorage.setItem(SESS_KEY, id);
    currentUser = { id, email, name, picture: '', local: true };
    if (!S.userName) { S.userName = name; $('#practitioner').value = name; $('#userName').value = name; }
    const gotGift = grantWelcomeKey(currentUser);
    await syncToCloud(false);
    renderAccountUI();
    $('#authMsg').textContent = `✓ Đã tạo tài khoản ${name}.` + (gotGift ? ' Tặng +1 Chìa khóa mở kinh!' : '');
    $('#authMsg').className = 'msg';
  };
  $('#localLoginBtn').onclick = async () => {
    const email = $('#localEmail').value.trim().toLowerCase();
    const pass = $('#localPass').value;
    if (!email || !pass) { $('#authMsg').textContent = 'Vui lòng nhập email/tên đăng nhập và mật khẩu.'; $('#authMsg').className = 'msg err'; return; }
    const accts = loadAccts();
    const id = 'local:' + email, a = accts[id];
    if (!a || a.hash !== await hashPass(pass)) { $('#authMsg').textContent = 'Sai tên đăng nhập hoặc mật khẩu.'; $('#authMsg').className = 'msg err'; return; }
    localStorage.setItem(SESS_KEY, id);
    currentUser = { id, email: a.email, name: a.name, picture: '', local: true };
    if (!S.userName) { S.userName = a.name; $('#practitioner').value = a.name; $('#userName').value = a.name; }
    if (a.data) applyCloudData(a.data, true);
    const gotGift = grantWelcomeKey(currentUser);
    await syncToCloud(false);
    renderAccountUI();
    $('#authMsg').textContent = `✓ Xin chào ${a.name}.` + (gotGift ? ' Tặng +1 Chìa khóa mở kinh!' : ' Đã tải dữ liệu tài khoản.');
    $('#authMsg').className = 'msg';
  };
  $('#exportBackup').onclick = () => {
    const blob = new Blob([JSON.stringify({ app: 'tinhtam', exportedAt: Date.now(), data: S }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tinhtam-backup-' + dayKey() + '.json';
    a.click();
  };
  $('#importBackup').onclick = () => $('#importFile').click();
  $('#importFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const j = JSON.parse(rd.result);
        applyCloudData(j.data || j, true);
        syncToCloud(false);
        $('#authMsg').textContent = '✓ Đã khôi phục dữ liệu từ tệp sao lưu.'; $('#authMsg').className = 'msg';
      } catch {
        $('#authMsg').textContent = 'Tệp sao lưu không hợp lệ.'; $('#authMsg').className = 'msg err';
      }
    };
    rd.readAsText(f);
    e.target.value = '';
  };
  $('#accountBtn').onclick = () => { $('#authMsg').textContent = ''; renderAccountUI(); ensureGsi(); $('#accountModal').showModal(); };
  $('#syncNow').onclick = () => syncToCloud(true);
  $('#logoutBtn').onclick = async () => {
    if (hasBackend) await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem(SESS_KEY);
    $('#localEmail').value = $('#localName').value = $('#localPass').value = '';
    currentUser = null; renderAccountUI(); ensureGsi();
    $('#authMsg').textContent = 'Đã chuyển về Tài khoản khách. Dữ liệu vẫn được giữ trên trình duyệt này.'; $('#authMsg').className = 'msg';
  };
  $('#saveClientId').onclick = async () => {
    const cid = $('#clientIdInput').value.trim();
    const res = await fetch('/api/auth/config', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ googleClientId: cid })
    });
    const j = await res.json();
    if (!res.ok) { $('#authMsg').textContent = j.error || 'Lỗi lưu Client ID'; $('#authMsg').className = 'msg err'; return; }
    googleClientId = j.googleClientId || '';
    $('#gSetupBox').hidden = !!googleClientId;
    $('#authMsg').textContent = '✓ Đã lưu Google Client ID.'; $('#authMsg').className = 'msg';
    ensureGsi();
  };

  /* ---------- Custom Dropdown (đẹp & mượt theo giao diện) ---------- */
  const CHEV = '<svg class="ddChevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>';
  const ddList = [];
  function closeAllDD(except) {
    ddList.forEach(w => { if (w !== except) w.classList.remove('open'); });
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('.ddWrap')) closeAllDD();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllDD();
  });
  function enhanceSelect(sel, cls = '') {
    if (!sel || sel.dataset.enhanced) return;
    sel.dataset.enhanced = '1';
    const wrap = document.createElement('div');
    wrap.className = 'ddWrap' + (cls ? ' ' + cls : '');
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.hidden = true;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ddBtn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.innerHTML = `<span class="ddLbl"></span>${CHEV}`;
    const menu = document.createElement('div');
    menu.className = 'ddMenu';
    menu.setAttribute('role', 'listbox');
    wrap.append(btn, menu);
    ddList.push(wrap);

    const lbl = btn.querySelector('.ddLbl');
    const sync = () => {
      const opt = sel.options[sel.selectedIndex];
      lbl.textContent = opt ? opt.textContent : '';
      menu.querySelectorAll('.ddOpt').forEach(b => b.classList.toggle('active', b.dataset.val === sel.value));
    };
    const build = () => {
      menu.innerHTML = '';
      const addOpt = o => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ddOpt'; b.dataset.val = o.value;
        b.disabled = o.disabled;
        b.innerHTML = `<span>${esc(o.textContent)}</span><span class="ddCheck">✓</span>`;
        b.onclick = () => {
          sel.value = o.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          closeAllDD();
        };
        menu.appendChild(b);
      };
      [...sel.children].forEach(ch => {
        if (ch.tagName === 'OPTGROUP') {
          const g = document.createElement('div'); g.className = 'ddGroup'; g.textContent = ch.label;
          menu.appendChild(g);
          [...ch.children].forEach(addOpt);
        } else if (ch.tagName === 'OPTION') addOpt(ch);
      });
      sync();
    };

    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    Object.defineProperty(sel, 'value', {
      get() { return desc.get.call(this); },
      set(v) { desc.set.call(this, v); sync(); }
    });
    new MutationObserver(build).observe(sel, { childList: true, subtree: true });
    sel.addEventListener('change', sync);
    btn.onclick = e => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains('open');
      closeAllDD(wrap);
      wrap.classList.toggle('open', willOpen);
      if (willOpen) {
        const act = menu.querySelector('.ddOpt.active');
        if (act) act.scrollIntoView({ block: 'nearest' });
      }
    };
    build();
  }

  /* ---------- Lịch âm, Lời Phật dạy mỗi ngày & PWA ---------- */
  let deferredInstall = null;
  function renderLunarBar() {
    const bar = $('#lunarBar');
    if (!bar || typeof LUNAR === 'undefined') return;
    const info = LUNAR.getLunarSummary(new Date());
    const sub = info.event ? info.event.label : info.nextLabel;
    const hasVk = info.event && info.event.vk && typeof VAN_KHAN !== 'undefined' && VAN_KHAN.some(v => v.id === info.event.vk);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    bar.innerHTML =
      `<div><b>🌙 ${esc(info.dateText)}</b>` +
      (sub ? `<small>${esc(sub)}</small>` : '') + `</div>` +
      `<div class="lunarActs">` +
      (hasVk ? `<button type="button" class="ghost small" id="lunarVkBtn">Mở bài cúng</button>` : '') +
      (deferredInstall && !isStandalone ? `<button type="button" class="primary small" id="installAppBtn">Cài App</button>` : '') +
      `</div>`;
    if (hasVk) $('#lunarVkBtn').onclick = () => {
      const item = VAN_KHAN.find(v => v.id === info.event.vk);
      if (item) openVK(item);
    };
    if ($('#installAppBtn')) $('#installAppBtn').onclick = async () => {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      try { await deferredInstall.userChoice; } catch {}
      deferredInstall = null;
      renderLunarBar();
    };
  }
  function renderDailyDharma() {
    const box = $('#dailyDharma');
    if (!box || typeof LUNAR === 'undefined') return;
    const d = LUNAR.getDailyDharma(new Date());
    box.innerHTML =
      `<div class="dharmaHead"><h3>Lời Phật dạy hôm nay</h3><span class="fine">${esc(d.s)}</span></div>` +
      `<blockquote class="dharmaQuote">${esc(d.q)}</blockquote>` +
      `<p class="dharmaMeaning">${esc(d.m)}</p>` +
      `<div class="dharmaFoot"><span id="dharmaAudioInfo" class="fine"></span>` +
      `<div class="row" style="margin:0"><button type="button" class="ghost small" id="dharmaSpeak">Nghe đọc</button>` +
      `<button type="button" class="ghost small" id="dharmaOpen">Đọc phẩm kinh</button></div></div>`;
    $('#dharmaSpeak').onclick = () => {
      const parts = [d.q.replace(/\n+/g, ', '), d.m].flatMap(t => splitSpeech(t));
      startSpeech($('#dharmaSpeak'), $('#dharmaAudioInfo'), parts);
    };
    $('#dharmaOpen').onclick = () => {
      const item = partBook('phapcu', d.p || 0);
      if (item) openReading(item.id);
    };
  }
  function initPWA() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredInstall = e;
      renderLunarBar();
    });
    window.addEventListener('appinstalled', () => {
      deferredInstall = null;
      renderLunarBar();
    });
  }

  /* ---------- Khởi tạo ---------- */
  enhanceSelect($('#themeSelect'), 'pill right');
  enhanceSelect($('#choose'), 'block');
  enhanceSelect($('#rounds .goal'));
  enhanceSelect($('#list'), 'full');
  enhanceSelect($('#copies .goal'));
  enhanceSelect($('#rate'));
  enhanceSelect($('#hnProv'), 'full');
  enhanceSelect($('#hnDist'), 'full');
  initHNLookup();
  renderLunarBar();
  renderDailyDharma();
  initPWA();
  document.body.classList.toggle('large', S.large);
  renderBuddha();
  $('#practitioner').value = S.userName || ''; $('#userName').value = S.userName || '';
  renderTheme(); renderBell(); renderChant(); renderFeatured(); renderBook(); initAuth();
})();

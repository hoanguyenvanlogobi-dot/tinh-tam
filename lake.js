// Nền thủy mặc hồ sen — vẽ bằng canvas với PRNG cố định để cảnh luôn giống nhau
(function () {
  const cv = document.getElementById('art');
  const ctx = cv.getContext('2d');
  const W = 1600, H = 1000, HORIZON = 560;

  function rng(seed) {
    return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  function mountain(r, base, amp, color, alpha, freq, fade) {
    const pts = [];
    const ph = [r() * 9, r() * 9, r() * 9];
    for (let x = -20; x <= W + 20; x += 10) {
      const t = x / W;
      // đối xứng: cao hai bên, trũng ở giữa để làm nổi nội dung
      const side = Math.pow(Math.abs(t - .5) * 2, 1.4);
      const n = Math.sin(t * freq + ph[0]) * .5 + Math.sin(t * freq * 2.3 + ph[1]) * .3 + Math.sin(t * freq * 5.1 + ph[2]) * .2;
      pts.push([x, base - amp * (.25 + side * .9) * (.6 + n * .4)]);
    }
    // núi
    const g = ctx.createLinearGradient(0, base - amp, 0, base);
    g.addColorStop(0, color); g.addColorStop(1, fade);
    ctx.globalAlpha = alpha; ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-20, base);
    pts.forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.lineTo(W + 20, base); ctx.fill();
    // bóng nước
    ctx.globalAlpha = alpha * .22;
    ctx.beginPath(); ctx.moveTo(-20, HORIZON);
    pts.forEach(p => ctx.lineTo(p[0], HORIZON + (base - p[1]) * .45 + (HORIZON - base)));
    ctx.lineTo(W + 20, HORIZON); ctx.fillStyle = color; ctx.fill();
    ctx.globalAlpha = 1;
  }

  function lotusLeaf(x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * .32, 0, .25, Math.PI * 2 - .05);
    ctx.lineTo(x, y); ctx.fill();
  }

  function lotusFlower(x, y, s, dark) {
    ctx.strokeStyle = dark ? '#2d4b40' : '#537869'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y + 40, x + 2, y + 80); ctx.stroke();
    [-60, 60, -35, 35, -15, 15, 0].forEach(a => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a * Math.PI / 180);
      const g = ctx.createLinearGradient(0, -s, 0, 0);
      g.addColorStop(0, dark ? '#b86171' : '#ce6577'); g.addColorStop(1, dark ? '#ebd5ca' : '#fff2e4');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-s * .32, -s * .35, -s * .25, -s * .8, 0, -s);
      ctx.bezierCurveTo(s * .25, -s * .8, s * .32, -s * .35, 0, 0); ctx.fill();
      ctx.restore();
    });
  }

  function pagoda(x, y, dark) {
    const body = dark ? '#0a1411' : '#41665d', win = dark ? '#f0cb75' : '#e4d6ae';
    ctx.fillStyle = body;
    let w = 70, h = 34, cy = y;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x - w * .32, cy - h, w * .64, h);
      ctx.fillStyle = win; ctx.fillRect(x - 4, cy - h * .7, 8, h * .45); ctx.fillStyle = body;
      ctx.beginPath(); ctx.moveTo(x - w * .62, cy - h + 4);
      ctx.quadraticCurveTo(x, cy - h - 18, x + w * .62, cy - h + 4);
      ctx.lineTo(x + w * .5, cy - h - 4); ctx.lineTo(x - w * .5, cy - h - 4); ctx.fill();
      cy -= h + 8; w *= .8; h *= .85;
    }
    ctx.fillRect(x - 2, cy - 30, 4, 32);
  }

  function paint() {
    const dark = document.body.classList.contains('dark');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = innerWidth, vh = innerHeight;
    cv.width = Math.min(3000, vw * dpr); cv.height = Math.min(2200, vh * dpr);
    const sc = Math.max(cv.width / W, cv.height / H);
    ctx.setTransform(sc, 0, 0, sc, (cv.width - W * sc) / 2, (cv.height - H * sc) / 2);
    const r = rng(16);

    // trời
    let g = ctx.createLinearGradient(0, 0, 0, HORIZON);
    g.addColorStop(0, dark ? '#0c1816' : '#f8f7ef'); g.addColorStop(1, dark ? '#162b25' : '#fff8e9');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON);
    if (dark) {
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = `rgba(244,238,215,${(.25 + r() * .55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(r() * W, r() * 340, .8 + r() * 1.4, 0, 7); ctx.fill();
      }
    }
    // mặt trời / trăng
    g = ctx.createRadialGradient(1255, 322, 10, 1255, 322, 120);
    g.addColorStop(0, dark ? '#f5e4b888' : '#f5bf8e88');
    g.addColorStop(.45, dark ? '#f5e4b833' : '#f5bf8e44');
    g.addColorStop(1, '#f5bf8e00');
    ctx.fillStyle = g; ctx.fillRect(1100, 170, 320, 320);
    if (dark) {
      ctx.fillStyle = '#fbf1d4c8';
      ctx.beginPath(); ctx.arc(1255, 322, 34, 0, 7); ctx.fill();
    }

    // hồ
    g = ctx.createLinearGradient(0, HORIZON, 0, H);
    g.addColorStop(0, dark ? '#142621' : '#f4f3e7'); g.addColorStop(1, dark ? '#091512' : '#b4d2c9');
    ctx.fillStyle = g; ctx.fillRect(0, HORIZON, W, H - HORIZON);

    // núi 5 lớp
    const mtFade = dark ? '#13241f' : '#f6f5e9';
    const mts = dark
      ? [['#1f352f', 470, 230, .9, 3], ['#1a2e28', 500, 200, .85, 4], ['#152621', 525, 170, .8, 5],
         ['#101f1b', 545, 130, .75, 6], ['#0b1613', 560, 90, .75, 8]]
      : [['#d5dfd7', 470, 230, .9, 3], ['#bacec7', 500, 200, .85, 4], ['#91afa8', 525, 170, .8, 5],
         ['#648e85', 545, 130, .75, 6], ['#36665f', 560, 90, .7, 8]];
    mts.forEach(m => mountain(r, m[1], m[2], m[0], m[3], m[4], mtFade));

    // gợn nước
    for (let i = 0; i < 3100; i++) {
      const y = HORIZON + Math.pow(r(), 1.6) * (H - HORIZON);
      const x = r() * W, len = 8 + r() * 40 * ((y - HORIZON) / 300 + .3);
      ctx.strokeStyle = dark ? (r() > .5 ? '#d8e8dc1d' : '#050b0933') : (r() > .5 ? '#fffff977' : '#83a7a321');
      ctx.lineWidth = .6 + r() * .8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }

    // chùa + cây
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = dark ? '#0a161377' : '#31594f42';
      ctx.beginPath(); ctx.arc(1380 + r() * 180, 470 + r() * 80, 8 + r() * 18, 0, 7); ctx.fill();
    }
    pagoda(1320, 560, dark);

    // chim
    ctx.strokeStyle = dark ? '#7e9c90' : '#385e56'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const x = 1000 + i * 40 + r() * 26, y = 120 + r() * 60, s = 8 + r() * 6;
      ctx.beginPath(); ctx.moveTo(x - s, y - s * .4); ctx.quadraticCurveTo(x - s * .4, y - s * .6, x, y);
      ctx.quadraticCurveTo(x + s * .4, y - s * .6, x + s, y - s * .4); ctx.stroke();
    }

    // lá sen (dày ở hai góc dưới)
    const cols = dark ? ['#1b3830bc', '#24463bbc', '#2d5347bc', '#142b24bc'] : ['#426f64bc', '#739887bc', '#9bb49bbc', '#325e54bc'];
    for (let i = 0; i < 210; i++) {
      const side = r() > .5;
      const x = side ? W - Math.pow(r(), 1.5) * 560 : Math.pow(r(), 1.5) * 560;
      const y = 640 + r() * 380;
      lotusLeaf(x, y, 14 + (y - 600) / 7 + r() * 16, cols[i % 4]);
    }
    lotusFlower(170, 760, 58, dark); lotusFlower(1440, 820, 70, dark); lotusFlower(1320, 720, 42, dark);

    // sương trung tâm
    g = ctx.createRadialGradient(800, 470, 40, 800, 470, 560);
    g.addColorStop(0, dark ? '#101f1b' : '#fffdf4');
    g.addColorStop(.5, dark ? '#101f1bd4' : '#fffcf3cf');
    g.addColorStop(1, dark ? '#101f1b00' : '#fffaf000');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // nhiễu hạt giấy
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - .5) * (dark ? 7 : 10);
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }

  window.paintLake = paint;
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(paint, 150); });
  paint();
})();

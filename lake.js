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

  const PALETTES = {
    day: {
      night: false, sky0: '#f8f7ef', sky1: '#fff8e9', sun0: '#f5bf8e88', sun1: '#f5bf8e44',
      lake0: '#f4f3e7', lake1: '#b4d2c9', mtFade: '#f6f5e9',
      mts: ['#d5dfd7', '#bacec7', '#91afa8', '#648e85', '#36665f'],
      rip0: '#fffff977', rip1: '#83a7a321', tree: '#31594f42', bird: '#385e56',
      leaves: ['#426f64bc', '#739887bc', '#9bb49bbc', '#325e54bc'],
      mist0: '#fffdf4', mist1: '#fffcf3cf', mist2: '#fffaf000', darkLotus: false
    },
    dark: {
      night: true, sky0: '#0c1816', sky1: '#162b25', sun0: '#f5e4b888', sun1: '#f5e4b833',
      lake0: '#142621', lake1: '#091512', mtFade: '#13241f',
      mts: ['#1f352f', '#1a2e28', '#152621', '#101f1b', '#0b1613'],
      rip0: '#d8e8dc1d', rip1: '#050b0933', tree: '#0a161377', bird: '#7e9c90',
      leaves: ['#1b3830bc', '#24463bbc', '#2d5347bc', '#142b24bc'],
      mist0: '#101f1b', mist1: '#101f1bd4', mist2: '#101f1b00', darkLotus: true
    },
    sandalwood: {
      night: false, sky0: '#f6ebd7', sky1: '#fdf6e8', sun0: '#e8a26288', sun1: '#e8a26244',
      lake0: '#f5ebd9', lake1: '#d2be9e', mtFade: '#f3e9d6',
      mts: ['#dfd2bc', '#cbb99e', '#b39a7d', '#8e7356', '#614833'],
      rip0: '#fff9eb77', rip1: '#8c6d4e21', tree: '#5b422d42', bird: '#5c422c',
      leaves: ['#786344bc', '#8e7858bc', '#a89474bc', '#5c4a31bc'],
      mist0: '#fbf3e4', mist1: '#fbf3e4cf', mist2: '#fbf3e400', darkLotus: false
    },
    indigo: {
      night: true, sky0: '#0a111d', sky1: '#142138', sun0: '#dbe8ff88', sun1: '#b8d0f533',
      lake0: '#121d30', lake1: '#080e1a', mtFade: '#101a2b',
      mts: ['#1d2c45', '#18253b', '#131e31', '#0f1828', '#0a111e'],
      rip0: '#d4e2f71d', rip1: '#04070e33', tree: '#09101c77', bird: '#859ec2',
      leaves: ['#1a2c44bc', '#233a57bc', '#2c486abc', '#132134bc'],
      mist0: '#0e1624', mist1: '#0e1624d4', mist2: '#0e162400', darkLotus: true
    },
    gold: {
      night: false, sky0: '#faf0d7', sky1: '#fff9ea', sun0: '#f0b84b88', sun1: '#f0b84b44',
      lake0: '#faf1dc', lake1: '#dfcb9b', mtFade: '#f8efd9',
      mts: ['#e6dac0', '#d8c59e', '#c4aa79', '#9f824e', '#6f552a'],
      rip0: '#fffdf277', rip1: '#9f824e21', tree: '#69512942', bird: '#6b5127',
      leaves: ['#7a6b3fbc', '#948350bc', '#ab9a68bc', '#5c4e28bc'],
      mist0: '#fdf7e7', mist1: '#fdf7e7cf', mist2: '#fdf7e700', darkLotus: false
    },
    sakura: {
      night: false, sky0: '#faeef2', sky1: '#fff7f9', sun0: '#f29eb488', sun1: '#f29eb444',
      lake0: '#faf0f4', lake1: '#dfc0cc', mtFade: '#f8edf1',
      mts: ['#e6d5dc', '#d6bcc7', '#bf9cab', '#9b7485', '#6b4757'],
      rip0: '#fff9fb77', rip1: '#9b748521', tree: '#6b475742', bird: '#6b4757',
      leaves: ['#5a7365bc', '#7b9485bc', '#9eb3a5bc', '#43594dbc'],
      mist0: '#fdf5f7', mist1: '#fdf5f7cf', mist2: '#fdf5f700', darkLotus: false
    },
    jade: {
      night: false, sky0: '#e9f5f1', sky1: '#f7fcf9', sun0: '#8fd4c088', sun1: '#8fd4c044',
      lake0: '#eaf5f2', lake1: '#aed4c8', mtFade: '#e7f3ef',
      mts: ['#cbe3dc', '#add0c6', '#84b5a7', '#588f80', '#2d6356'],
      rip0: '#f9fffd77', rip1: '#588f8021', tree: '#2d635642', bird: '#2d6356',
      leaves: ['#356e60bc', '#569484bc', '#7db3a3bc', '#235246bc'],
      mist0: '#f3faf7', mist1: '#f3faf7cf', mist2: '#f3faf700', darkLotus: false
    },
    obsidian: {
      night: true, sky0: '#09090b', sky1: '#141418', sun0: '#e5c98b77', sun1: '#e5c98b28',
      lake0: '#101014', lake1: '#060608', mtFade: '#0e0e12',
      mts: ['#1d1d22', '#18181d', '#141418', '#101014', '#0b0b0e'],
      rip0: '#e6e6eb18', rip1: '#00000044', tree: '#07070977', bird: '#9a9688',
      leaves: ['#1f1f24bc', '#28282ebc', '#32323abc', '#16161abc'],
      mist0: '#0c0c0f', mist1: '#0c0c0fd4', mist2: '#0c0c0f00', darkLotus: true
    },
    crimson: {
      night: false, sky0: '#f5eae6', sky1: '#fcf6f3', sun0: '#d9816b88', sun1: '#d9816b44',
      lake0: '#f4eae6', lake1: '#d4b5ab', mtFade: '#f3e8e4',
      mts: ['#e3d1cb', '#d1b7ae', '#b8958a', '#91675c', '#5e3932'],
      rip0: '#fff8f577', rip1: '#91675c21', tree: '#5e393242', bird: '#5e3932',
      leaves: ['#4d6658bc', '#6b8576bc', '#8ba394bc', '#394f43bc'],
      mist0: '#faf2ef', mist1: '#faf2efcf', mist2: '#faf2ef00', darkLotus: false
    }
  };

  function paint() {
    const theme = document.body.dataset.theme || (document.body.classList.contains('dark') ? 'dark' : 'day');
    const P = PALETTES[theme] || PALETTES.day;
    const dark = P.night;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = innerWidth, vh = innerHeight;
    cv.width = Math.min(3000, vw * dpr); cv.height = Math.min(2200, vh * dpr);
    const sc = Math.max(cv.width / W, cv.height / H);
    ctx.setTransform(sc, 0, 0, sc, (cv.width - W * sc) / 2, (cv.height - H * sc) / 2);
    const r = rng(16);

    // trời
    let g = ctx.createLinearGradient(0, 0, 0, HORIZON);
    g.addColorStop(0, P.sky0); g.addColorStop(1, P.sky1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON);
    if (dark) {
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = `rgba(244,238,215,${(.25 + r() * .55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(r() * W, r() * 340, .8 + r() * 1.4, 0, 7); ctx.fill();
      }
    }
    // mặt trời / trăng
    g = ctx.createRadialGradient(1255, 322, 10, 1255, 322, 120);
    g.addColorStop(0, P.sun0);
    g.addColorStop(.45, P.sun1);
    g.addColorStop(1, '#f5bf8e00');
    ctx.fillStyle = g; ctx.fillRect(1100, 170, 320, 320);
    if (dark) {
      ctx.fillStyle = theme === 'indigo' ? '#e6effdc8' : '#fbf1d4c8';
      ctx.beginPath(); ctx.arc(1255, 322, 34, 0, 7); ctx.fill();
    }

    // hồ
    g = ctx.createLinearGradient(0, HORIZON, 0, H);
    g.addColorStop(0, P.lake0); g.addColorStop(1, P.lake1);
    ctx.fillStyle = g; ctx.fillRect(0, HORIZON, W, H - HORIZON);

    // núi 5 lớp
    const mtSpecs = [[470, 230, .9, 3], [500, 200, .85, 4], [525, 170, .8, 5], [545, 130, .75, 6], [560, 90, .72, 8]];
    mtSpecs.forEach((m, i) => mountain(r, m[0], m[1], P.mts[i], m[2], m[3], P.mtFade));

    // gợn nước
    for (let i = 0; i < 3100; i++) {
      const y = HORIZON + Math.pow(r(), 1.6) * (H - HORIZON);
      const x = r() * W, len = 8 + r() * 40 * ((y - HORIZON) / 300 + .3);
      ctx.strokeStyle = r() > .5 ? P.rip0 : P.rip1;
      ctx.lineWidth = .6 + r() * .8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }

    // chùa + cây
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = P.tree;
      ctx.beginPath(); ctx.arc(1380 + r() * 180, 470 + r() * 80, 8 + r() * 18, 0, 7); ctx.fill();
    }
    pagoda(1320, 560, dark);

    // chim
    ctx.strokeStyle = P.bird; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const x = 1000 + i * 40 + r() * 26, y = 120 + r() * 60, s = 8 + r() * 6;
      ctx.beginPath(); ctx.moveTo(x - s, y - s * .4); ctx.quadraticCurveTo(x - s * .4, y - s * .6, x, y);
      ctx.quadraticCurveTo(x + s * .4, y - s * .6, x + s, y - s * .4); ctx.stroke();
    }

    // lá sen (dày ở hai góc dưới)
    for (let i = 0; i < 210; i++) {
      const side = r() > .5;
      const x = side ? W - Math.pow(r(), 1.5) * 560 : Math.pow(r(), 1.5) * 560;
      const y = 640 + r() * 380;
      lotusLeaf(x, y, 14 + (y - 600) / 7 + r() * 16, P.leaves[i % 4]);
    }
    lotusFlower(170, 760, 58, P.darkLotus); lotusFlower(1440, 820, 70, P.darkLotus); lotusFlower(1320, 720, 42, P.darkLotus);

    // sương trung tâm
    g = ctx.createRadialGradient(800, 470, 40, 800, 470, 560);
    g.addColorStop(0, P.mist0);
    g.addColorStop(.5, P.mist1);
    g.addColorStop(1, P.mist2);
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

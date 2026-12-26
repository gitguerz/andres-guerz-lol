// Andre's Dominican Barber Shop:
// 28-tile double-six domino chain + hardened on-device hand flick + accessible mobile navigation.
// Privacy: Camera video stays 100% on-device; zero data is collected, recorded, or uploaded.

const canvas = document.getElementById('dominoes');
const ctx = canvas.getContext('2d');
const hint = document.getElementById('domino-hint');
const pushBtn = document.getElementById('push');
const handBtn = document.getElementById('hand-on');
const video = document.getElementById('cam');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- accessible mobile menu disclosure ----------
const menuBtn = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
if (menuBtn && mobileNav) {
  const closeMenu = () => {
    mobileNav.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  };
  menuBtn.addEventListener('click', () => {
    const opening = mobileNav.hidden;
    mobileNav.hidden = !opening;
    menuBtn.setAttribute('aria-expanded', String(opening));
    menuBtn.textContent = opening ? 'Close' : 'Menu';
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileNav.hidden) {
      closeMenu();
      menuBtn.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!mobileNav.hidden && !mobileNav.contains(e.target) && !menuBtn.contains(e.target)) {
      closeMenu();
    }
  });
}

// ---------- 28-tile double-six domino set ----------
const faces = [];
for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) faces.push([a, b]);
const PIPS = {
  0: [],
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]
};

let W = 0, H = 0, dpr = 1, tiles = [], done = false;

function layout() {
  const r = canvas.getBoundingClientRect();
  W = r.width;
  H = r.height;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  const perRow = Math.max(7, Math.min(28, Math.floor(W / 44)));
  const rows = Math.ceil(28 / perRow);
  const per = Math.ceil(28 / rows);
  const rowH = H / rows;
  const gap = W / (per + 0.6);
  const tw = Math.min(gap * 0.4, rowH * 0.37);
  const th = tw * 2;

  tiles = faces.map((f, i) => {
    const row = Math.floor(i / per);
    const col = i % per;
    const dir = row % 2 ? -1 : 1;
    const x = dir > 0 ? gap * (col + 0.8) : W - gap * (col + 0.8);
    return { f, x, y: rowH * (row + 1) - rowH * 0.12, w: tw, h: th, dir, row, a: 0, v: 0, state: 'up', gap };
  });
  tiles.forEach((t, i) => {
    const n = tiles[i + 1];
    t.next = n && n.row === t.row ? n : null;
    t.turn = n && n.row !== t.row ? n : null;
  });
  done = false;
}

function push(t, v = 0.05) {
  if (!t || t.state !== 'up') return;
  t.state = 'falling';
  t.v = v;
}

function step() {
  for (const t of tiles) {
    if (t.state !== 'falling') continue;
    t.v += 0.006 + 0.02 * Math.sin(t.a);
    t.a += t.v;
    const contact = t.next ? Math.asin(Math.min(1, (t.gap - t.w) / t.h)) : Math.PI / 2 - 0.06;
    if (t.a >= contact) {
      t.a = contact;
      t.state = 'rest';
      if (t.next) push(t.next, t.v * 0.8);
      else if (t.turn) setTimeout(() => push(t.turn, 0.05), still ? 0 : 90);
      else finish();
    }
  }
}

function finish() {
  done = true;
  hint.innerHTML = '<span lang="es">¡Capicúa!</span> You\'re next in the chair.';
  pushBtn.textContent = 'Stand them up';
}

function drawTile(t) {
  const px = t.x + (t.dir * t.w) / 2;
  const py = t.y;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath();
  ctx.ellipse(
    t.x + t.dir * Math.sin(t.a) * t.h * 0.5,
    t.y + 3,
    t.w * 0.8 + Math.sin(t.a) * t.h * 0.45,
    4,
    0,
    0,
    7
  );
  ctx.fill();

  ctx.translate(px, py);
  ctx.rotate(t.dir * t.a);
  const x0 = t.dir > 0 ? -t.w : 0;

  ctx.fillStyle = '#f7f2e8';
  ctx.strokeStyle = '#0b1426';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x0, -t.h, t.w, t.h, t.w * 0.14);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x0 + t.w * 0.15, -t.h / 2);
  ctx.lineTo(x0 + t.w * 0.85, -t.h / 2);
  ctx.stroke();

  ctx.fillStyle = '#0b1426';
  t.f.forEach((n, half) => {
    for (const [gx, gy] of PIPS[n]) {
      ctx.beginPath();
      ctx.arc(
        x0 + t.w * (0.25 + gx * 0.25),
        -t.h + (t.h * half) / 2 + t.h * (0.12 + gy * 0.13),
        t.w * 0.075,
        0,
        7
      );
      ctx.fill();
    }
  });
  ctx.restore();
}

function draw() {
  if (!still) step();
  else {
    while (tiles.some((t) => t.state === 'falling')) step();
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  tiles.forEach(drawTile);
  requestAnimationFrame(draw);
}

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  let best = null;
  let d = 1e9;
  for (const t of tiles) {
    const dd = Math.hypot(t.x - x, t.y - t.h / 2 - y);
    if (t.state === 'up' && dd < d) {
      d = dd;
      best = t;
    }
  }
  if (best && d < 80) push(best);
});

pushBtn.addEventListener('click', () => {
  if (done) {
    layout();
    hint.textContent = 'A full set, 28 tiles. Push the first one.';
    pushBtn.textContent = 'Push it';
    return;
  }
  push(tiles.find((t) => t.state === 'up'));
});

// ---------- hardened hand tracking: flick right to tip the tiles ----------
let landmarker = null;
let activeStream = null;
let camState = 'off'; // 'off' | 'starting' | 'on'
let camSession = 0;
let lastX = null;

function stopCam(silent = false) {
  camSession++;
  camState = 'off';
  lastX = null;
  if (activeStream) {
    activeStream.getTracks().forEach((t) => {
      t.enabled = false;
      t.stop();
    });
    activeStream = null;
  }
  if (video && video.srcObject) {
    video.srcObject.getTracks().forEach((t) => {
      t.enabled = false;
      t.stop();
    });
    video.pause();
    video.srcObject = null;
    video.removeAttribute('src');
  }
  handBtn.setAttribute('aria-pressed', 'false');
  handBtn.textContent = 'Flick with my hand';
  if (!silent && !done) {
    hint.textContent = 'Camera off. Tap a tile or press Push it.';
  }
}

async function startCam() {
  const session = ++camSession;
  camState = 'starting';
  handBtn.setAttribute('aria-pressed', 'true');
  handBtn.textContent = 'Cancel camera…';
  hint.textContent = 'Starting on-device hand tracking (0 data collected)…';

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 640, height: 480 },
      audio: false
    });
    if (session !== camSession) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    activeStream = stream;
    video.srcObject = stream;
    await video.play();

    if (!landmarker) {
      const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
      const files = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      const model = await vision.HandLandmarker.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      });
      if (session !== camSession) {
        model.close?.();
        return;
      }
      landmarker = model;
    }
    if (session !== camSession) return;

    camState = 'on';
    handBtn.setAttribute('aria-pressed', 'true');
    handBtn.textContent = 'Turn camera off';
    hint.textContent = 'Flick your hand to the right, like you\'re tipping the first tile.';
    track(session);
  } catch {
    if (session !== camSession) return;
    stopCam(true);
    hint.textContent = 'Camera unavailable or declined. Tap a tile or press Push it.';
  }
}

function track(session) {
  if (camState !== 'on' || session !== camSession) return;
  if (landmarker && video.readyState >= 2) {
    const res = landmarker.detectForVideo(video, performance.now());
    const h = res.landmarks && res.landmarks[0];
    if (h) {
      const x = 1 - h[9].x;
      if (lastX !== null && x - lastX > 0.045 && !done) {
        push(tiles.find((t) => t.state === 'up'));
      }
      lastX = x;
    } else {
      lastX = null;
    }
  }
  requestAnimationFrame(() => track(session));
}

handBtn.addEventListener('click', () => {
  if (camState === 'off') startCam();
  else stopCam(false);
});

window.addEventListener('pagehide', () => { if (camState !== 'off') stopCam(true); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && camState !== 'off') stopCam(true);
});

// ---------- open now (America/New_York) and today's row ----------
(function openState() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const day = now.getDay();
  const m = now.getHours() * 60 + now.getMinutes();
  const hours = {
    0: [600, 930],   // Sun 10:00 AM - 3:30 PM
    1: [600, 1140],  // Mon 10:00 AM - 7:00 PM
    2: [600, 1140],  // Tue
    3: [600, 1140],  // Wed
    4: [600, 1140],  // Thu
    5: [540, 1170],  // Fri 9:00 AM - 7:30 PM
    6: [540, 1170]   // Sat
  };
  const badge = document.getElementById('open-badge');
  const h = hours[day];
  if (m >= h[0] && m < h[1]) {
    badge.classList.add('is-open');
    badge.textContent = 'Open now · Walk in';
  } else {
    badge.textContent = 'Closed now';
  }
  document.querySelectorAll('.week tr').forEach((r) => {
    if (r.dataset.days.split(' ').includes(String(day))) r.classList.add('is-today');
  });
})();

// ---------- start ----------
layout();
let rw = W;
addEventListener('resize', () => {
  if (canvas.getBoundingClientRect().width !== rw) {
    rw = canvas.getBoundingClientRect().width;
    layout();
  }
});
requestAnimationFrame(draw);

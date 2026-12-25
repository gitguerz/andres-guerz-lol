// Andre's: a full double-six set of dominoes (28 tiles) standing in a row. Push one and they all go down.
// On wide screens it's one long row; on narrow screens the row snakes back and forth, and the chain turns at each end.

const canvas = document.getElementById('dominoes');                  // the table
const ctx = canvas.getContext('2d');                                 // its pen
const hint = document.getElementById('domino-hint');                 // the line that says what to do
const pushBtn = document.getElementById('push');                     // "Push it"
const handBtn = document.getElementById('hand-on');                  // "Flick with my hand"
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; // people who asked for less motion

const faces = [];                                                    // the 28 tiles of a double-six set
for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) faces.push([a, b]); // 0|0, 0|1 … 6|6
const PIPS = {                                                       // where the pips sit on a 3 x 3 grid, for each number
  0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};

let W = 0, H = 0, dpr = 1, tiles = [], done = false;                 // canvas size, the tiles, and whether the chain finished
function layout() {                                                  // place the tiles for this screen size
  const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); // size
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); // pixels
  const perRow = Math.max(7, Math.min(28, Math.floor(W / 44)));      // tiles that fit in a row, at least 44 px apart
  const rows = Math.ceil(28 / perRow), per = Math.ceil(28 / rows);   // rows needed, and tiles per row
  const rowH = H / rows, gap = W / (per + .6);                       // row height, spacing between tiles
  const tw = Math.min(gap * .4, rowH * .37), th = tw * 2;            // tile size: twice as tall as wide, and narrow enough to really tip
  tiles = faces.map((f, i) => {                                      // one tile per face
    const row = Math.floor(i / per), col = i % per, dir = row % 2 ? -1 : 1; // which row, which spot, which way it falls
    const x = dir > 0 ? gap * (col + .8) : W - gap * (col + .8);     // left to right, then right to left
    return { f, x, y: rowH * (row + 1) - rowH * .12, w: tw, h: th, dir, row, a: 0, v: 0, state: 'up', gap }; // the tile
  });
  tiles.forEach((t, i) => { const n = tiles[i + 1]; t.next = n && n.row === t.row ? n : null; t.turn = n && n.row !== t.row ? n : null; }); // who it hits next
  done = false;                                                      // a fresh set
}

function push(t, v = .05) {                                          // start a tile falling
  if (!t || t.state !== 'up') return;                                // only standing tiles
  t.state = 'falling'; t.v = v;                                      // off it goes
}

function step() {                                                    // move the falling tiles
  for (const t of tiles) {                                           // every tile
    if (t.state !== 'falling') continue;                             // only the moving ones
    t.v += .006 + .02 * Math.sin(t.a); t.a += t.v;                   // gravity pulls harder the more it leans
    const contact = t.next ? Math.asin(Math.min(1, (t.gap - t.w) / t.h)) : Math.PI / 2 - .06; // where it meets the next tile, or the table
    if (t.a >= contact) {                                            // it hit something
      t.a = contact; t.state = 'rest';                               // lean there
      if (t.next) push(t.next, t.v * .8);                            // pass the push along the row
      else if (t.turn) setTimeout(() => push(t.turn, .05), still ? 0 : 90); // end of a row: the chain turns the corner
      else finish();                                                 // that was the last one
    }
  }
}

function finish() {                                                  // the whole set is down
  done = true;                                                       // remember it
  hint.textContent = '¡Capicúa! You\'re next in the chair.';         // the domino word for a perfect finish
  pushBtn.textContent = 'Stand them up';                             // offer to reset
}

function drawTile(t) {                                               // draw one domino
  const px = t.x + t.dir * t.w / 2, py = t.y;                        // pivot: the bottom corner it falls over
  ctx.save();                                                        // keep settings tidy
  ctx.fillStyle = 'rgba(0,0,0,.28)';                                 // its shadow on the table
  ctx.beginPath(); ctx.ellipse(t.x + t.dir * Math.sin(t.a) * t.h * .5, t.y + 3, t.w * .8 + Math.sin(t.a) * t.h * .45, 4, 0, 0, 7); ctx.fill(); // stretches as it falls
  ctx.translate(px, py); ctx.rotate(t.dir * t.a);                    // tip it over its corner
  const x0 = t.dir > 0 ? -t.w : 0;                                   // the tile sits on the side away from the pivot
  ctx.fillStyle = '#f6f1e7'; ctx.strokeStyle = '#0d1629'; ctx.lineWidth = 1.6; // tile white, dark edge
  ctx.beginPath(); ctx.roundRect(x0, -t.h, t.w, t.h, t.w * .14); ctx.fill(); ctx.stroke(); // the tile
  ctx.beginPath(); ctx.moveTo(x0 + t.w * .15, -t.h / 2); ctx.lineTo(x0 + t.w * .85, -t.h / 2); ctx.stroke(); // the line across the middle
  ctx.fillStyle = '#0d1629';                                         // pips
  t.f.forEach((n, half) => {                                         // top number, then bottom number
    for (const [gx, gy] of PIPS[n]) {                                // each pip
      ctx.beginPath(); ctx.arc(x0 + t.w * (.25 + gx * .25), -t.h + t.h * half / 2 + t.h * (.12 + gy * .13), t.w * .075, 0, 7); ctx.fill(); // draw it
    }
  });
  ctx.restore();                                                     // done with this tile
}

function draw() {                                                    // one frame
  if (!still) step(); else { while (tiles.some(t => t.state === 'falling')) step(); } // reduced motion: jump to the end
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); // clear
  tiles.forEach(drawTile);                                           // every tile
  requestAnimationFrame(draw);                                       // next frame
}

canvas.addEventListener('pointerdown', e => {                        // tap a tile to push it
  const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; // where they tapped
  let best = null, d = 1e9;                                          // the nearest standing tile
  for (const t of tiles) { const dd = Math.hypot(t.x - x, t.y - t.h / 2 - y); if (t.state === 'up' && dd < d) { d = dd; best = t; } } // find it
  if (best && d < 80) push(best);                                    // close enough: push it
});
pushBtn.addEventListener('click', () => {                            // "Push it" / "Stand them up"
  if (done) { layout(); hint.textContent = 'A full set, 28 tiles. Push the first one.'; pushBtn.textContent = 'Push it'; return; } // reset
  push(tiles.find(t => t.state === 'up'));                           // push the first one still standing
});

// ---------- hand tracking: flick your hand to the right ----------
let landmarker = null, camOn = false, lastX = null;                  // the hand model, camera state, last wrist position
handBtn.addEventListener('click', async () => {                      // "Flick with my hand"
  if (camOn) { stopCam(); return; }                                  // pressing again turns it off
  handBtn.textContent = 'Starting camera…';                          // tell them it's working
  try {
    const video = document.getElementById('cam');                    // the hidden video
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } }); // front camera
    await video.play();                                              // start the feed
    if (!landmarker) {                                               // load the hand model once
      const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs'); // MediaPipe
      const files = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'); // its engine
      landmarker = await vision.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 }); // one hand
    }
    camOn = true; handBtn.setAttribute('aria-pressed', 'true'); handBtn.textContent = 'Camera off'; // it's on
    hint.textContent = 'Flick your hand to the right, like you\'re tipping the first tile.'; // new instruction
    track(video);                                                    // start watching
  } catch (err) { handBtn.textContent = 'Camera unavailable'; }      // no camera, or permission denied
});
function track(video) {                                              // read the hand every frame
  if (!camOn) return;                                                // stopped
  const res = landmarker.detectForVideo(video, performance.now());   // find the hand
  const h = res.landmarks && res.landmarks[0];                       // the first hand
  if (h) {                                                           // a hand is in view
    const x = 1 - h[9].x;                                            // palm position, flipped like a mirror
    if (lastX !== null && x - lastX > .045 && !done) push(tiles.find(t => t.state === 'up')); // a quick move right: push
    lastX = x;                                                       // remember it
  } else lastX = null;                                               // no hand
  requestAnimationFrame(() => track(video));                         // next frame
}
function stopCam() {                                                 // turn the camera off
  camOn = false; const v = document.getElementById('cam');           // stop tracking
  if (v.srcObject) v.srcObject.getTracks().forEach(t => t.stop());   // release the camera
  v.srcObject = null; handBtn.setAttribute('aria-pressed', 'false'); handBtn.textContent = 'Flick with my hand'; // back to the start
}

// ---------- open now, and today's row ----------
(function openState() {                                              // is the shop open, in New York time?
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })); // the shop's clock
  const day = now.getDay(), m = now.getHours() * 60 + now.getMinutes(); // weekday and minutes since midnight
  const hours = { 0: [600, 930], 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [540, 1170], 6: [540, 1170] }; // open every day
  const badge = document.getElementById('open-badge'), h = hours[day]; // badge and today's hours
  if (m >= h[0] && m < h[1]) { badge.classList.add('is-open'); badge.textContent = 'Open now, walk in'; } else badge.textContent = 'Closed now'; // open or closed
  document.querySelectorAll('.week tr').forEach(r => { if (r.dataset.days.split(' ').includes(String(day))) r.classList.add('is-today'); }); // today's row
})();

// ---------- start ----------
layout();                                                            // place the tiles
let rw = W; addEventListener('resize', () => { if (canvas.getBoundingClientRect().width !== rw) { rw = canvas.getBoundingClientRect().width; layout(); } }); // re-place them if the width changes
requestAnimationFrame(draw);                                         // start drawing

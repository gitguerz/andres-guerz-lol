// Andre's Dominican Barber Shop — Full-Bleed 3D Santo Domingo Domino-Club Particle Backdrop
// Renders a custom depth-sorted 3D Gaussian Splatting cloud in Three.js (WebGL):
// drifting volumetric ivory domino silhouettes, Dominican crimson & cobalt neon light-rails,
// and warm colmado streetlamp bokeh embers.
// Accessibility: Honors prefers-reduced-motion and provides a Pause motion toggle (WCAG 2.2 SC 2.2.2).

const hero = document.querySelector('.hero');
const canvas = document.getElementById('splat-canvas');
const pauseBtn = document.getElementById('pause-3d-btn');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && canvas) {
  initSplatClub().catch(() => {
    if (pauseBtn) pauseBtn.hidden = true;
  });
}

async function initSplatClub() {
  const THREE = await import('https://esm.sh/three@0.170.0');

  const isCompact = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#081e44');
  scene.fog = new THREE.FogExp2('#081e44', 0.042);

  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 80);
  camera.position.set(0, 0.1, 7.2);

  const splats = [];
  let seed = 14512553;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // tag: 0 = static ambient, 1 = floating volumetric domino cluster, 2 = drifting golden/crimson street embers
  const pushSplat = (x, y, z, r, g, b, size, alpha, tag = 0) => {
    splats.push({ x, y, z, r, g, b, size, alpha, tag });
  };

  // 1. Deep cobalt night-sky atmosphere & warm colmado wall glow
  const bgCount = isCompact ? 650 : 1000;
  for (let i = 0; i < bgCount; i++) {
    const x = (rnd() - 0.5) * 19;
    const y = (rnd() - 0.5) * 10;
    const z = -4.2 + (rnd() - 0.5) * 1.4;
    const redGlow = Math.max(0, 1 - Math.hypot(x - 3.6, y - 1.2) / 5.2);
    const goldGlow = Math.max(0, 1 - Math.hypot(x + 3.8, y - 1.8) / 4.8);
    pushSplat(
      x, y, z,
      0.06 + redGlow * 0.48 + goldGlow * 0.28,
      0.14 + redGlow * 0.06 + goldGlow * 0.20,
      0.34 + (1 - redGlow) * 0.18,
      0.9 + rnd() * 1.35,
      0.20 + rnd() * 0.16,
      0
    );
  }

  // 2. Diagonal Dominican Crimson & Ivory Neon Streetlight Rails in mid-depth
  const rails = [
    { x0: -6.5, y0: -2.4, x1: 6.5, y1: 2.8, z: -2.4, r: 0.96, g: 0.16, b: 0.26 },
    { x0: -6.5, y0: -2.0, x1: 6.5, y1: 3.2, z: -2.55, r: 0.98, g: 0.95, b: 0.88 },
    { x0: -6.5, y0: 2.4, x1: 6.5, y1: -1.8, z: -2.9, r: 0.18, g: 0.48, b: 0.98 }
  ];
  const railDots = isCompact ? 160 : 260;
  for (const rail of rails) {
    for (let i = 0; i < railDots; i++) {
      const t = i / railDots;
      const x = rail.x0 + (rail.x1 - rail.x0) * t + (rnd() - 0.5) * 0.24;
      const y = rail.y0 + (rail.y1 - rail.y0) * t + (rnd() - 0.5) * 0.24;
      const z = rail.z + (rnd() - 0.5) * 0.22;
      pushSplat(x, y, z, rail.r, rail.g, rail.b, 0.22 + rnd() * 0.24, 0.44 + rnd() * 0.22, 0);
    }
  }

  // 3. Floating 3D Volumetric Domino Tiles (luminous bone shells + crimson/gold pips)
  const dominoClusters = [
    { cx: 3.8, cy: 1.0, cz: -0.6, rot: -0.26, scale: 1.05 },
    { cx: -4.2, cy: 1.4, cz: -1.3, rot: 0.22, scale: 0.85 },
    { cx: 1.2, cy: -1.5, cz: -1.6, rot: 0.14, scale: 0.82 }
  ];
  const shellDots = isCompact ? 140 : 230;
  for (const d of dominoClusters) {
    const cosR = Math.cos(d.rot);
    const sinR = Math.sin(d.rot);
    // Ivory tile body
    for (let i = 0; i < shellDots; i++) {
      const lx = (rnd() - 0.5) * 1.05 * d.scale;
      const ly = (rnd() - 0.5) * 2.05 * d.scale;
      const lz = (rnd() - 0.5) * 0.18;
      const rx = d.cx + lx * cosR - ly * sinR;
      const ry = d.cy + lx * sinR + ly * cosR;
      const isDivider = Math.abs(ly) < 0.06 * d.scale;
      pushSplat(
        rx, ry, d.cz + lz,
        isDivider ? 0.96 : 0.98,
        isDivider ? 0.20 : 0.95,
        isDivider ? 0.28 : 0.88,
        0.16 + rnd() * 0.12,
        isDivider ? 0.72 : 0.42,
        1
      );
    }
    // Glowing crimson & gold pip clusters
    const pipOffsets = [
      [-0.25, 0.58], [0.25, 0.58], [0, 0.36],
      [-0.25, -0.38], [0.25, -0.38], [-0.25, -0.68], [0.25, -0.68]
    ];
    for (const [px, py] of pipOffsets) {
      const sx = px * d.scale;
      const sy = py * d.scale;
      const rx = d.cx + sx * cosR - sy * sinR;
      const ry = d.cy + sx * sinR + sy * cosR;
      for (let k = 0; k < 14; k++) {
        pushSplat(
          rx + (rnd() - 0.5) * 0.06,
          ry + (rnd() - 0.5) * 0.06,
          d.cz + 0.12,
          0.98, 0.22, 0.30,
          0.14 + rnd() * 0.08,
          0.78,
          1
        );
      }
    }
  }

  // 4. Drifting warm gold-amber & crimson bokeh embers in foreground depth
  const emberCount = isCompact ? 180 : 320;
  for (let i = 0; i < emberCount; i++) {
    const isGold = rnd() > 0.35;
    pushSplat(
      (rnd() - 0.5) * 13,
      (rnd() - 0.5) * 7.2,
      0.4 + rnd() * 3.8,
      isGold ? 0.98 : 1.0,
      isGold ? 0.76 : 0.32,
      isGold ? 0.28 : 0.40,
      0.10 + rnd() * 0.28,
      0.22 + rnd() * 0.26,
      2
    );
  }

  splats.sort((a, b) => a.z - b.z);

  const count = splats.length;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const tags = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const s = splats[i];
    positions[i * 3] = s.x;
    positions[i * 3 + 1] = s.y;
    positions[i * 3 + 2] = s.z;
    colors[i * 3] = s.r;
    colors[i * 3 + 1] = s.g;
    colors[i * 3 + 2] = s.b;
    sizes[i] = s.size;
    alphas[i] = s.alpha;
    tags[i] = s.tag;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geometry.setAttribute('aTag', new THREE.BufferAttribute(tags, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uPixelRatio: { value: renderer.getPixelRatio() },
      uTime: { value: 0 }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      attribute float aTag;
      uniform float uPixelRatio;
      uniform float uTime;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vec3 pos = position;

        // Tag 1: gentle levitation of volumetric domino clusters
        if (aTag > 0.5 && aTag < 1.5) {
          pos.y += sin(uTime * 0.65 + pos.x * 0.4) * 0.16;
          pos.x += cos(uTime * 0.4 + pos.y * 0.3) * 0.06;
        }
        // Tag 2: drifting bokeh embers
        if (aTag > 1.5) {
          pos.y += sin(uTime * 0.55 + pos.x * 0.85) * 0.18;
          pos.x += cos(uTime * 0.38 + pos.z * 0.7) * 0.12;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp((aSize * 305.0 * uPixelRatio) / max(-mvPosition.z, 0.6), 2.0, 200.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;
        float gauss = exp(-r2 * 18.0);
        gl_FragColor = vec4(vColor, gauss * vAlpha);
      }
    `
  });

  scene.add(new THREE.Points(geometry, material));

  let paused = still;
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;
  const clock = new THREE.Clock();

  function resize() {
    const r = hero.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  }

  if (pauseBtn) {
    if (paused) {
      pauseBtn.setAttribute('aria-pressed', 'true');
      pauseBtn.textContent = 'Resume motion';
    }
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? 'Resume motion' : 'Pause motion';
    });
  }

  hero.addEventListener('pointermove', (e) => {
    if (paused) return;
    const r = hero.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    targetX = Math.max(-1, Math.min(1, nx));
    targetY = Math.max(-0.8, Math.min(0.8, -ny));
  });

  function renderSingleFrame() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    camera.position.x = curX * 1.1;
    camera.position.y = 0.1 + curY * 0.45;
    camera.lookAt(0, 0, -1.6);
    renderer.render(scene, camera);
  }

  function loop() {
    if (!paused) {
      material.uniforms.uTime.value = clock.getElapsedTime();
      renderSingleFrame();
    }
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);
  renderSingleFrame();
  requestAnimationFrame(loop);
}

// A snow globe of Spellen (Ortsteil of Voerde, Niederrhein, NRW):
// flat farmland, a church, a farmhouse, a wind turbine, bare trees —
// all under falling snow inside a glass globe with a wooden base.
// Shake it (click the globe or the button) and the snow swirls, then settles.

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

const pageCss = `
  #globe-wrap {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    background: radial-gradient(circle at 50% 30%, #24344d 0%, #131c2b 70%);
    font-family: system-ui, sans-serif;
    padding: 1rem;
  }
  #globe {
    display: block;
    cursor: grab;
    touch-action: none;
  }
  #globe:active { cursor: grabbing; }
  #caption {
    color: #dfe8f2;
    font-size: 0.95rem;
    text-align: center;
    line-height: 1.4;
  }
  #caption strong { color: #ffffff; font-size: 1.1rem; }
  #shake {
    background: #b8232f;
    color: #f6ecd6;
    border: none;
    border-radius: 0.5rem;
    padding: 0.5rem 1.25rem;
    font: 700 1rem system-ui, sans-serif;
    cursor: pointer;
  }
  #shake:hover { background: #d12b38; }
`;
const style = document.createElement('style');
style.textContent = pageCss;
document.head.appendChild(style);

app.innerHTML = `
  <div id="globe-wrap">
    <canvas id="globe"></canvas>
    <button id="shake">🌨 Shake the globe</button>
    <p id="caption"><strong>Spellen</strong><br>Ortsteil von Voerde · Niederrhein · NRW<br>
      <small>click or drag the globe to shake it</small></p>
  </div>
`;

const canvasEl = app.querySelector<HTMLCanvasElement>('#globe');
if (canvasEl === null) throw new Error('Missing #globe canvas');
const canvas = canvasEl;
const context = canvas.getContext('2d');
if (context === null) throw new Error('No 2d context');
const ctx = context;

// ---- sizing -------------------------------------------------------------
let W = 0;
let H = 0;
let R = 0; // globe radius (glass)
let cx = 0;
let cy = 0;
let dpr = 1;

function resize(): void {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = Math.min(window.innerWidth - 24, window.innerHeight - 220, 560);
  W = H = size;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  R = size / 2 - 6;
  cx = size / 2;
  cy = size / 2;
}
resize();
window.addEventListener('resize', resize);

// ---- snow particles ------------------------------------------------------
interface Flake {
  x: number; // relative to globe centre, in globe units
  y: number;
  vx: number;
  vy: number;
  r: number; // flake radius
  phase: number;
  depth: number; // 0..1, parallax
  settled: boolean; // resting on the ground
}

const FLAKES = 240;
const flakes: Flake[] = [];

function spawnFlake(f: Flake, atTop: boolean): void {
  const a = Math.random() * Math.PI * 2;
  const rr = Math.sqrt(Math.random()) * (R - 4);
  f.x = Math.cos(a) * rr;
  f.y = atTop ? -(R * 0.9) + Math.random() * R * 0.4 : Math.sin(a) * rr;
  f.vx = 0;
  f.vy = 0;
  f.r = 0.8 + Math.random() * 1.8;
  f.phase = Math.random() * Math.PI * 2;
  f.depth = Math.random();
  f.settled = false;
}
for (let i = 0; i < FLAKES; i++) {
  const f: Flake = { x: 0, y: 0, vx: 0, vy: 0, r: 1, phase: 0, depth: 0, settled: false };
  spawnFlake(f, false);
  flakes.push(f);
}

// ---- shake energy --------------------------------------------------------
let energy = 0; // 0..1, decays
let wobble = 0; // wobble phase timer, seconds remaining
function shake(strength = 1): void {
  energy = Math.min(1, energy + 0.8 * strength);
  wobble = Math.max(wobble, 1.6 * strength);
  for (const f of flakes) {
    const a = Math.random() * Math.PI * 2;
    const s = (2 + Math.random() * 5) * strength;
    f.vx += Math.cos(a) * s;
    f.vy += Math.sin(a) * s - 2 * strength;
    if (f.settled) {
      // throw the settled snow back into the air
      f.settled = false;
      f.vx = (Math.random() - 0.5) * 14 * strength;
      f.vy = -(4 + Math.random() * 10) * strength;
    }
  }
}

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const dx = e.clientX - rect.left - cx;
  const dy = e.clientY - rect.top - cy;
  if (Math.hypot(dx, dy) <= R) shake(1);
});
app.querySelector<HTMLButtonElement>('#shake')?.addEventListener('click', () => shake(1));

// ---- scene drawing -------------------------------------------------------
function drawChurch(x: number, y: number, s: number): void {
  // y = ground line, s = scale (church height ~ s)
  ctx.save();
  ctx.translate(x, y);
  // nave
  ctx.fillStyle = '#f3efe6';
  ctx.fillRect(-s * 0.55, -s * 0.55, s * 1.1, s * 0.55);
  // nave roof
  ctx.fillStyle = '#3d4a5c';
  ctx.beginPath();
  ctx.moveTo(-s * 0.62, -s * 0.55);
  ctx.lineTo(0, -s * 0.82);
  ctx.lineTo(s * 0.62, -s * 0.55);
  ctx.closePath();
  ctx.fill();
  // tower
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(-s * 0.18, -s * 1.15, s * 0.36, s * 1.15);
  // spire
  ctx.fillStyle = '#3d4a5c';
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, -s * 1.15);
  ctx.lineTo(0, -s * 1.55);
  ctx.lineTo(s * 0.22, -s * 1.15);
  ctx.closePath();
  ctx.fill();
  // window
  ctx.fillStyle = '#2b3a4d';
  ctx.beginPath();
  ctx.arc(0, -s * 0.95, s * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-s * 0.06, -s * 0.42, s * 0.12, s * 0.22);
  ctx.restore();
}

function drawHouse(x: number, y: number, s: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(-s * 0.5, -s * 0.5, s, s * 0.5);
  ctx.fillStyle = '#5a4636';
  ctx.beginPath();
  ctx.moveTo(-s * 0.56, -s * 0.5);
  ctx.lineTo(0, -s * 0.8);
  ctx.lineTo(s * 0.56, -s * 0.5);
  ctx.closePath();
  ctx.fill();
  // lit windows
  ctx.fillStyle = '#f4c95b';
  ctx.fillRect(-s * 0.32, -s * 0.38, s * 0.18, s * 0.16);
  ctx.fillRect(s * 0.14, -s * 0.38, s * 0.18, s * 0.16);
  ctx.restore();
}

function drawTurbine(x: number, y: number, s: number, t: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#dfe6ee';
  ctx.lineWidth = Math.max(2, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -s);
  ctx.stroke();
  // hub
  ctx.translate(0, -s);
  ctx.fillStyle = '#eef2f7';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
  // blades
  const spin = t * 0.0012;
  ctx.strokeStyle = '#eef2f7';
  ctx.lineWidth = Math.max(1.5, s * 0.03);
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTree(x: number, y: number, s: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#5b4636';
  ctx.lineWidth = Math.max(1.5, s * 0.06);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -s);
  // branches
  ctx.moveTo(0, -s * 0.5);
  ctx.lineTo(-s * 0.35, -s * 0.8);
  ctx.moveTo(0, -s * 0.6);
  ctx.lineTo(s * 0.35, -s * 0.9);
  ctx.moveTo(0, -s * 0.8);
  ctx.lineTo(-s * 0.2, -s * 1.1);
  ctx.moveTo(0, -s * 0.85);
  ctx.lineTo(s * 0.2, -s * 1.15);
  ctx.stroke();
  ctx.restore();
}

function drawScene(t: number): void {
  const g = R; // scale relative to globe radius
  const ground = g * 0.55; // ground line below centre

  // sky
  const sky = ctx.createLinearGradient(0, cy - R, 0, cy + ground);
  sky.addColorStop(0, '#b9d2e6');
  sky.addColorStop(1, '#e8f1f8');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // snowy ground
  ctx.fillStyle = '#f4f8fc';
  ctx.beginPath();
  ctx.moveTo(cx - R, cy + ground);
  ctx.quadraticCurveTo(cx, cy + ground - g * 0.08, cx + R, cy + ground);
  ctx.lineTo(cx + R, cy + R);
  ctx.lineTo(cx - R, cy + R);
  ctx.closePath();
  ctx.fill();

  // hedge line in the distance
  ctx.fillStyle = '#7c8f7d';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ground - 2, R * 1.05, g * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // landscape of Spellen
  drawTurbine(cx - R * 0.62, cy + ground + 2, R * 0.62, t);
  drawChurch(cx - R * 0.12, cy + ground + 4, R * 0.42);
  drawHouse(cx + R * 0.34, cy + ground + 6, R * 0.34);
  drawTree(cx + R * 0.62, cy + ground + 8, R * 0.3);
  drawTree(cx - R * 0.4, cy + ground + 10, R * 0.24);
}

function drawGlass(): void {
  // rim
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 1, 0, Math.PI * 2);
  ctx.stroke();

  // highlight
  const hl = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, 4, cx - R * 0.4, cy - R * 0.45, R * 0.9);
  hl.addColorStop(0, 'rgba(255,255,255,0.35)');
  hl.addColorStop(0.25, 'rgba(255,255,255,0.08)');
  hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  // inner shadow at bottom
  const sh = ctx.createRadialGradient(cx, cy + R * 0.2, R * 0.5, cx, cy + R * 0.2, R);
  sh.addColorStop(0, 'rgba(20,40,70,0)');
  sh.addColorStop(1, 'rgba(20,40,70,0.28)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
}

function drawBase(): void {
  const bw = R * 1.15;
  const bh = R * 0.22;
  const by = cy + R - 4;
  const grad = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
  grad.addColorStop(0, '#5a3b22');
  grad.addColorStop(0.5, '#8a5a34');
  grad.addColorStop(1, '#5a3b22');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2, by);
  ctx.lineTo(cx + bw / 2, by);
  ctx.lineTo(cx + bw / 2 - 10, by + bh);
  ctx.lineTo(cx - bw / 2 + 10, by + bh);
  ctx.closePath();
  ctx.fill();
  // brass lip
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(cx - bw / 2 - 4, by - 6, bw + 8, 8);
}

// ---- main loop -----------------------------------------------------------
let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  energy = Math.max(0, energy - dt * 0.5);
  wobble = Math.max(0, wobble - dt);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // wobble the whole globe while shaking
  const wob = wobble > 0 ? Math.sin(now * 0.04) * wobble * 7 : 0;
  const wobY = wobble > 0 ? Math.cos(now * 0.031) * wobble * 4 : 0;

  ctx.save();
  ctx.translate(wob, wobY);

  // scene, clipped to the globe
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 2, 0, Math.PI * 2);
  ctx.clip();
  drawScene(now);

  // snow
  ctx.fillStyle = '#ffffff';
  const windBase = Math.sin(now * 0.0004) * 0.6;
  for (const f of flakes) {
    const wind = windBase + (energy > 0 ? (Math.random() - 0.5) * energy * 8 : 0);
    f.vx += (wind - f.vx) * dt * 2;
    const fall = (12 + f.depth * 30) * (1 + energy * 3);
    f.vy += (fall - f.vy) * dt * 2;
    if (energy > 0) {
      f.vx += (Math.random() - 0.5) * energy * 40 * dt;
      f.vy += (Math.random() - 0.5) * energy * 40 * dt;
    }
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    // settle on the ground once things are calm
    if (!f.settled && energy < 0.05 && f.y >= R * 0.55 - 2) {
      f.settled = true;
      f.y = R * 0.55 - 1 - Math.random() * 4;
      f.x = Math.max(-R * 0.8, Math.min(R * 0.8, f.x));
      f.vx = 0;
      f.vy = 0;
    }

    // keep inside the globe
    const d = Math.hypot(f.x, f.y);
    if (d > R - 3) {
      const nx = f.x / d;
      const ny = f.y / d;
      f.x = nx * (R - 3);
      f.y = ny * (R - 3);
      f.vx *= -0.3;
      f.vy *= -0.3;
    }
    ctx.globalAlpha = 0.6 + f.depth * 0.4;
    ctx.beginPath();
    ctx.arc(cx + f.x, cy + f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawGlass();
  drawBase();
  ctx.restore();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

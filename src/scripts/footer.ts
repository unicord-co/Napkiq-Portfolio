// The stretchy edge on top of the footer. The red dot on the footer logo's "i" swells, jumps out, lands on the edge
// as a ball, bounces and settles into a dip. The logo then gets its dot back.
// Move the mouse through the edge to pluck it, drag the ball to throw it, or tap the ball on a phone.
const edge = document.querySelector<HTMLElement>('.edge')!;
const canvas = edge.querySelector('canvas')!;
const dot = edge.querySelector<HTMLElement>('.edge-ball')!;
const logo = document.querySelector<HTMLElement>('.footer-logo')!;
const logoDot = logo.querySelector<HTMLElement>('.logo-dot')!; // sits exactly over the dot in the logo picture
const ctx = canvas.getContext('2d')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const GAP = 8;        // px between points on the line
const STEP = 1 / 240; // seconds per physics step
const SPEED = 900;    // how fast a wave travels, px/s. SPEED * STEP must stay below GAP
const PULL = 20;      // how strongly the line returns to flat
const WEIGHT = 12;    // ball weight. More makes a deeper dip
const GRAVITY = 2200;
const SWELL = .45;    // seconds the dot swells in the logo before it jumps

let width = 0, height = 0, rest = 0, r = 0, count = 0;
let y = new Float32Array(0), v = new Float32Array(0); // each point's distance below flat, and its speed
const ball = { x: 0, y: 0, vx: 0, vy: 0 };
// 'swell' in the logo, 'rise' up through the edge, then 'play' as a normal ball
let stage: 'swell' | 'rise' | 'play' = 'play';
let clock = 0, small = 1, size = 1, startY = 0, topY = 0;
let held = false, frame = 0, last = 0, owed = 0, quiet = 0;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function measure() {
  const before = width;
  width = edge.clientWidth;
  height = edge.clientHeight;
  rest = parseFloat(getComputedStyle(edge).getPropertyValue('--flat')) * height;
  r = dot.offsetWidth / 2;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = getComputedStyle(edge.parentElement!).backgroundColor;
  count = Math.ceil(width / GAP) + 1;
  y = new Float32Array(count);
  v = new Float32Array(count);
  if (before) ball.x *= width / before;
}

function step() {
  // The line: each point is pulled towards its neighbours and back to flat. Both ends are fixed.
  const c = (SPEED / GAP) ** 2;
  for (let i = 1; i < count - 1; i++) v[i] += (c * (y[i - 1] + y[i + 1] - 2 * y[i]) - PULL * y[i] - 2.2 * v[i]) * STEP;

  if (stage === 'swell') {
    clock += STEP;
    size = small * (1 + 1.1 * Math.sin(Math.min(clock / SWELL, 1) * Math.PI * .5) ** 2);
    if (clock >= SWELL) jump();
  }
  if (!held && stage !== 'swell') {
    ball.vy += GRAVITY * STEP;
    ball.vx *= 1 - .8 * STEP;
  }
  if (stage === 'rise') {
    const before = ball.y;
    ball.x += ball.vx * STEP;
    ball.y += ball.vy * STEP;
    size = Math.max(size, clamp((startY - ball.y) / (startY - topY), 0, 1));
    // It lifts the line as it comes up through it.
    if (before > rest && ball.y <= rest) for (let i = 1; i < count - 1; i++) v[i] -= 620 * Math.exp(-(((i * GAP - ball.x) / 60) ** 2));
    if (ball.vy >= 0) { stage = 'play'; size = 1; logoDot.classList.remove('gone'); }
  }
  // Where the ball overlaps the line, they push each other apart.
  const from = Math.max(1, Math.ceil((ball.x - r) / GAP)), to = Math.min(count - 2, Math.floor((ball.x + r) / GAP));
  for (let i = from; i <= to && stage === 'play'; i++) {
    const dx = i * GAP - ball.x;
    const overlap = ball.y + Math.sqrt(Math.max(0, r * r - dx * dx)) - (rest + y[i]);
    if (overlap <= 0 || overlap > 2 * r) continue;
    const push = Math.max(0, 5000 * overlap + 14 * (ball.vy - v[i]));
    v[i] += push * STEP;
    if (held) continue;
    ball.vy -= (push / WEIGHT) * STEP;
    ball.vx -= (push / WEIGHT) * (dx / r) * STEP;
  }
  for (let i = 1; i < count - 1; i++) {
    y[i] += v[i] * STEP;
    const lowest = height - rest - 6;
    if (y[i] > lowest) { y[i] = lowest; v[i] *= -.3; }
    if (y[i] < -rest) { y[i] = -rest; v[i] *= -.3; }
  }
  if (held || stage !== 'play') return;
  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP;
  if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx) * .7; }
  if (ball.x > width - r) { ball.x = width - r; ball.vx = -Math.abs(ball.vx) * .7; }
  if (ball.y > height - r) { ball.y = height - r; ball.vy = -Math.abs(ball.vy) * .5; }
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.moveTo(0, height + 1);
  ctx.lineTo(0, rest + y[0]);
  for (let i = 1; i < count; i++) ctx.lineTo(i * GAP, rest + y[i]);
  ctx.lineTo(width + GAP, height + 1);
  ctx.fill();
  const speed = held || stage === 'swell' ? 0 : Math.hypot(ball.vx, ball.vy);
  const stretch = 1 + Math.min(speed / 7000, .16);
  const turn = Math.atan2(ball.vy, ball.vx);
  dot.style.transform = `translate(${ball.x - r}px, ${ball.y - r}px) rotate(${turn}rad) scale(${size * stretch}, ${size / stretch}) rotate(${-turn}rad)`;
}

function tick(now: number) {
  // Keep the leftover time for the next frame, so it runs at the same speed on every screen.
  owed += clamp((now - last) / 1000, 0, .05);
  last = now;
  const steps = Math.floor(owed / STEP);
  owed -= steps * STEP;
  let moving = Math.abs(ball.vx) + Math.abs(ball.vy);
  for (let i = 0; i < steps; i++) step();
  for (const n of v) moving = Math.max(moving, Math.abs(n));
  draw();
  // Stop working once everything has been still for a second.
  quiet = moving < 3 && !held && stage === 'play' ? quiet + steps * STEP : 0;
  frame = quiet > 1 ? 0 : requestAnimationFrame(tick);
}
function wake() {
  quiet = 0;
  if (frame || calm) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

// Puts the ball exactly over the logo's dot and hides the one underneath.
function start() {
  y.fill(0);
  v.fill(0);
  const from = logoDot.getBoundingClientRect(), box = edge.getBoundingClientRect();
  Object.assign(ball, { x: from.left + from.width / 2 - box.left, y: from.top + from.height / 2 - box.top, vx: 0, vy: 0 });
  stage = 'swell';
  clock = 0;
  small = size = from.width / (2 * r);
  logoDot.classList.add('gone');
  dot.style.opacity = '1';
}
function jump() {
  stage = 'rise';
  startY = ball.y;
  topY = rest - r * 5;
  ball.vy = -Math.sqrt(2 * GRAVITY * (startY - topY));
  const air = -ball.vy / GRAVITY + Math.sqrt((2 * r * 4) / GRAVITY);
  ball.vx = (width * .42 - ball.x) / air;
}

measure();
edge.classList.add('live');
if (calm) {
  // No movement: work out where the ball comes to rest and show only that.
  const settle = () => { y.fill(0); v.fill(0); dot.style.opacity = '1'; Object.assign(ball, { x: width * .66, y: rest - r, vx: 0, vy: 0 }); for (let i = 0; i < 2400; i++) { step(); ball.vx = 0; } ball.vy = 0; draw(); };
  settle();
  addEventListener('resize', () => { measure(); settle(); });
} else {
  let seen = false;
  new IntersectionObserver((changes) => {
    const e = changes.at(-1)!; // several changes can arrive together, and the last is current
    if (e.isIntersecting && !seen) { seen = true; start(); wake(); }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 1 }).observe(logo); // jump only once the logo can be seen
  new IntersectionObserver((changes) => {
    if (changes.at(-1)!.isIntersecting) return;
    seen = held = false;
    cancelAnimationFrame(frame);
    frame = 0;
    dot.style.opacity = '0';
    logoDot.classList.remove('gone');
  }).observe(edge.parentElement!);
  // Phones fire resize when the address bar hides, so only a new width counts.
  addEventListener('resize', () => { if (edge.clientWidth !== width) { measure(); wake(); } });

  let px = 0, py = 0, pt = 0, pvx = 0, pvy = 0;
  addEventListener('pointermove', (e) => {
    if (!seen || e.pointerType === 'touch') return;
    const box = edge.getBoundingClientRect();
    const x = e.clientX - box.left, yy = e.clientY - box.top, dt = Math.max(e.timeStamp - pt, 4) / 1000;
    const fresh = dt < .1;
    pvx = fresh ? clamp((x - px) / dt, -2200, 2200) : 0;
    pvy = fresh ? clamp((yy - py) / dt, -2200, 2200) : 0;
    if (held) {
      ball.x = clamp(x, r, width - r);
      ball.y = Math.min(yy, height - r);
      ball.vx = ball.vy = 0;
      wake();
    } else if (fresh) {
      // Passing through the line, or close to it, plucks it.
      const line = rest + (y[clamp(Math.round(x / GAP), 0, count - 1)] ?? 0);
      if ((py - line) * (yy - line) <= 0 || Math.abs(yy - line) < 14) {
        for (let i = 1; i < count - 1; i++) v[i] += pvy * .45 * Math.exp(-(((i * GAP - x) / 46) ** 2));
        wake();
      }
    }
    px = x; py = yy; pt = e.timeStamp;
  }, { passive: true });

  dot.addEventListener('pointerdown', (e) => {
    if (stage !== 'play') return;
    if (e.pointerType === 'touch') {
      ball.vy = -1050;
      ball.vx = (ball.x < width / 2 ? 1 : -1) * 260;
    } else if (e.button === 0) {
      held = true;
      dot.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
    wake();
  });
  const release = (e: PointerEvent) => {
    if (!held) return;
    held = false;
    const still = e.timeStamp - pt > 80;
    ball.vx = still ? 0 : clamp(pvx, -1600, 1600);
    ball.vy = still ? 0 : clamp(pvy, -1500, 1500);
    wake();
  };
  dot.addEventListener('pointerup', release);
  dot.addEventListener('pointercancel', release);
}

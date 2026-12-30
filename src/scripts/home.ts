import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { layout, at, clock, summary, START } from '../lib/floor';
import { setTable, seat, tableIn, still } from './plan';
import './demo';
import './outlets';

gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];

// ─── Opening: photo, navbar, then the words ──────────────────────────────────
if (document.documentElement.classList.contains('opening')) {
  const scene = $<HTMLImageElement>('.hero-scene');
  const words = SplitText.create('.hero h1', { type: 'words' });
  document.documentElement.classList.remove('opening'); // from() hides each part again before the next paint

  // Long, soft easing and only transform and opacity, so every frame is cheap to draw.
  const parts = [scene, '.site-header', words.words, '.hero .lead', '.hero-pill'];
  gsap.set(parts, { willChange: 'transform, opacity' });

  // The photo waits until it has loaded, so the zoom is never spent on an empty frame.
  const zoom = gsap.timeline({ paused: true })
    .from(scene, { opacity: 0, duration: 1.4, ease: 'sine.out' }, 0)
    .from(scene, { scale: 1.12, duration: 2.6, ease: 'expo.out' }, 0);

  const rest = gsap.timeline({ paused: true, defaults: { duration: 1.3, ease: 'expo.out' } })
    .from('.site-header', { yPercent: -130 }, 0.1)
    .from($$('.logo, .site-header li, .nav-cta'), { opacity: 0, y: -10, duration: 1, stagger: 0.045 }, 0.45)
    .from(words.words, { opacity: 0, y: 36, stagger: 0.07 }, 0.35)
    .from('.hero .lead', { opacity: 0, y: 24 }, 0.8)
    .from('.hero-pill', { opacity: 0, y: 20 }, 1);

  const loaded = scene.decode().catch(() => {});
  const ready = Promise.race([loaded, new Promise((done) => setTimeout(done, 600))]);
  // Start once the rest of this file has run, so setup work can't cause a stutter.
  ready.then(() => requestAnimationFrame(() => rest.play()));
  loaded.then(() => requestAnimationFrame(() => zoom.play()));
  Promise.all([zoom, rest]).then(() => {
    words.revert();
    gsap.set([scene, '.site-header', '.hero .lead', '.hero-pill', ...$$('.logo, .site-header li, .nav-cta')], { clearProps: 'transform,opacity,willChange' });
  });
}

// ─── Hero: drag through Saturday ─────────────────────────────────────────────
{
  const hero = $('.hero-floor');
  const range = $<HTMLInputElement>('#hour');
  const shown = new Map<number, string>();
  const show = (minute: number) => {
    for (const { id } of layout) {
      const look = at(id, minute), key = JSON.stringify(look);
      if (shown.get(id) === key) continue;
      shown.set(id, key);
      setTable(tableIn(hero, id), look);
    }
    $('#clock').textContent = clock(minute);
    $('#count').textContent = summary(minute);
    range.setAttribute('aria-valuetext', `${clock(minute)} pm, ${summary(minute)}`);
    range.style.setProperty('--at', `${(minute / 300) * 100}%`);
  };
  show(START);
  range.disabled = false;
  range.addEventListener('input', () => { intro?.kill(); show(Number(range.value)); });

  // Plays once, for under five seconds, then it's yours to drag.
  let intro: gsap.core.Tween | undefined;
  if (!still.matches) {
    const time = { m: 0 };
    ScrollTrigger.create({
      trigger: hero, start: 'top 80%', once: true,
      onEnter: () => {
        gsap.from($$('.t', hero), { scale: 0.6, autoAlpha: 0, duration: 0.6, stagger: 0.04, ease: 'back.out(1.6)', clearProps: 'scale,opacity,visibility' });
        intro = gsap.to(time, {
          m: START, duration: 4, delay: 0.4, ease: 'power1.inOut',
          onUpdate: () => { const m = Math.round(time.m / 5) * 5; range.value = String(m); show(m); },
        });
      },
    });
  }
}

// ─── One table, one night ────────────────────────────────────────────────────
{
  const stage = $('.stage');
  const plan = $('.plan', stage);
  const four = tableIn(stage, 4);
  const cards = $$('.card', stage);
  const queue = $('.queue', stage);
  const steps = $$('.step');
  const total = $('#total');
  const scenes = [
    { state: 'held', label: 'Held', guests: 0 },
    { state: 'reserved', label: 'Meera', guests: 0 },
    { state: 'occupied', label: 'Meera', guests: 4 },
    { state: 'occupied', label: 'Meera', guests: 4 },
    { state: 'conflict', label: 'Conflict', guests: 4 },
    { state: 'occupied', label: 'Farhan', guests: 4 },
  ] as const;
  let now = -1;

  const play = (i: number) => {
    if (i === now) return;
    now = i;
    const t = still.matches ? 0 : 1;
    steps.forEach((s, n) => s.classList.toggle('on', n === i));
    setTable(four, scenes[i]);
    if (i === 5 && t) { gsap.set($$('.guest', four), { opacity: 0, scale: 0 }); seat(four, 4, 1.3); }

    cards.forEach((card, n) => {
      gsap.killTweensOf([card, ...$$('[data-in]', card)]);
      if (n !== i) return void gsap.to(card, { autoAlpha: 0, y: n < i ? -40 : 40, rotation: 0, duration: 0.3 * t, ease: 'power2.in' });
      gsap.fromTo(card, { autoAlpha: 0, y: 70, rotation: 5 }, { autoAlpha: 1, y: 0, rotation: Number(card.dataset.tilt), duration: 0.7 * t, delay: 0.15 * t, ease: 'back.out(1.3)' });
      gsap.fromTo($$('[data-in]', card), { autoAlpha: 0, x: 14 }, { autoAlpha: 1, x: 0, duration: 0.35 * t, stagger: 0.12 * t, delay: 0.45 * t, ease: 'power2.out' });
    });
    gsap.to(queue, { autoAlpha: i === 4 ? 1 : 0, x: i === 4 ? 0 : -60, duration: 0.6 * t, ease: 'power3.out', overwrite: true });

    if (i === 5) {
      const n = { v: t ? 0 : 1340 };
      gsap.to(n, { v: 1340, duration: 1 * t, delay: 0.5 * t, ease: 'power2.out', onUpdate: () => { total.textContent = Math.round(n.v).toLocaleString('en-IN'); } });
      total.textContent = Math.round(n.v).toLocaleString('en-IN');
    }
  };

  // Move the "camera" so table 4 fills the left of the stage and the cards sit on the right.
  const frame = () => {
    const scale = 2;
    gsap.set(plan, { transformOrigin: '0 0', scale, x: stage.clientWidth * (0.24 - 0.17 * scale), y: stage.clientHeight * (0.5 - 0.5 * scale), force3D: false });
  };
  frame();
  new ResizeObserver(frame).observe(stage);

  gsap.set(cards, { autoAlpha: 0 });
  gsap.set(queue, { autoAlpha: 0, x: -60 });
  play(0);
  steps.forEach((step, i) => ScrollTrigger.create({
    trigger: step, start: 'top 62%', end: 'bottom 62%',
    onToggle: (self) => { if (self.isActive) play(i); },
  }));
}

// ─── Refund slider ───────────────────────────────────────────────────────────
{
  const range = $<HTMLInputElement>('#cancel');
  const show = () => {
    const v = Number(range.value);
    const share = v >= 90 ? 0 : 1 - (v / 90) * 0.75;
    const text = v >= 90 ? 'No refund' : v >= 30 ? 'Smaller refund' : 'Biggest refund';
    const when = v >= 90 ? 'The last hour' : v >= 30 ? 'Cutting it close' : 'Plenty of notice';
    $('#back').textContent = text;
    $('#when').textContent = when;
    range.setAttribute('aria-valuetext', `${when}: ${text.toLowerCase()}`);
    range.style.setProperty('--at', `${v}%`);
    gsap.to('#share', { scaleX: share, duration: still.matches ? 0 : 0.4, ease: 'power3.out', overwrite: true });
  };
  range.disabled = false;
  range.addEventListener('input', show);
  show();
}

// ─── Scroll movement ─────────────────────────────────────────────────────────
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  $$('.band h2').forEach((h) => gsap.from(h, { y: 50, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));

  $$('.problem li').forEach((li) => gsap.fromTo(li, { color: '#6f6b65' }, { color: '#1e1e1e', ease: 'none', scrollTrigger: { trigger: li, start: 'top 80%', end: 'top 50%', scrub: true } }));

  ScrollTrigger.batch('.lines > li, .rows li, .later li, .legend div', {
    start: 'top 92%', once: true,
    onEnter: (els) => gsap.fromTo(els, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.07, ease: 'power3.out', clearProps: 'all' }),
  });

  // The big table at the end fills up as you reach it.
  const yours = $('.yours');
  gsap.set($$('.guest', yours), { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
  gsap.from(yours, { rotation: -14, scale: 0.85, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'top 20%', scrub: 0.6 } });
  ScrollTrigger.create({ trigger: yours, start: 'top 70%', onEnter: () => seat(yours, 6), onLeaveBack: () => seat(yours, 0) });

  // End of the night: the last guests leave as the footer scrolls into view.
  const empty = $('.empty-floor');
  const last = $$('.guest', empty);
  gsap.set(last, { opacity: 1, transformOrigin: '50% 50%' });
  gsap.timeline({ scrollTrigger: { trigger: empty, start: 'top 95%', end: 'bottom 65%', scrub: 0.5 } })
    .to(last, { opacity: 0, y: 60, duration: 0.4, stagger: { each: 0.06, from: 'random' }, ease: 'power1.in' });
  gsap.from('.last-line', { y: 60, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.last-line', start: 'top 90%', once: true } });
});
document.fonts.ready.then(() => ScrollTrigger.refresh());

// ─── Glass label in the hero ─────────────────────────────────────────────────
// Only Chromium can bend what sits behind an element, and it needs the lens in exact pixels.
if ('userAgentData' in navigator) {
  const pill = $('.hero-pill'), map = $('#lens feImage');
  new ResizeObserver(() => {
    map.setAttribute('width', String(pill.offsetWidth));
    map.setAttribute('height', String(pill.offsetHeight));
    pill.classList.add('lens');
  }).observe(pill);
}

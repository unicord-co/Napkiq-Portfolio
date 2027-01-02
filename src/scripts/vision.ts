import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const rise = { opacity: 0, y: 32, duration: 0.9, stagger: 0.1, ease: 'power3.out' };

function reveal(parts: string) {
  for (const part of document.querySelectorAll(parts)) {
    gsap.from(part.matches('h2') ? part : part.children, { ...rise, scrollTrigger: { trigger: part, start: 'top 82%', once: true } });
  }
}

// Holds the picture still and zooms out as the visitor scrolls: a table, a floor, the outlets of one business,
// the whole town, and last the red dot in the logo.
function zoomOut() {
  const section = document.querySelector<HTMLElement>('.zoom')!;
  const svg = section.querySelector<SVGElement>('svg')!;
  const world = svg.querySelector<SVGElement>('.world')!;
  const town = svg.querySelector<SVGElement>('.town')!;
  const logo = svg.querySelector<SVGElement>('.logo-end')!;
  const dot = svg.querySelector<SVGElement>('.dot-end')!;
  const here = svg.querySelector<SVGElement>('.here')!;
  const outlets = [...svg.querySelectorAll<SVGElement>('.outlet')].map((el) => {
    const x = Number(el.dataset.x) - 3, y = Number(el.dataset.y) - 3;
    // When each outlet lights up. It starts with the lights off, and the middle three belong to the same owner.
    const at = x === 0 && y === 0 ? 0.4 : y === 0 && Math.abs(x) === 1 ? 1.5 : 2 + Math.hypot(x, y) / 5;
    return { el, at };
  });
  const captions = [...section.querySelectorAll<HTMLElement>('li')];
  const size = svg.getAttribute('viewBox')!;
  svg.removeAttribute('viewBox');
  section.classList.add('zooming');

  const camera = { step: 0 };
  let width = 0, height = 0, current = -1;
  const measure = () => ({ width, height } = svg.getBoundingClientRect());

  function draw() {
    // How big one pixel of the logo file is at the end. The logo's drawn part is 828 by 295.
    const end = Math.min((width * 0.82) / 828, (height * 0.6) / 295);
    const scales = [Math.min(width, height) / 90, Math.min(width / 170, height / 236), width / 510, Math.max(width / 1190, height / 1652), (end * 30) / 1100];
    const from = Math.min(Math.floor(camera.step), 3), part = camera.step - from;
    // Zoom by the same factor per scroll, so it feels even from a table to a town.
    const scale = scales[from] * (scales[from + 1] / scales[from]) ** part;
    // The view drifts from the table to the middle of its outlet.
    const drift = Math.min(camera.step, 1);
    const x = 630 - 35 * drift;
    // In the last step the dot slides from the middle to its place over the "i".
    const last = Math.max(camera.step - 3, 0), slide = last ** 1.5;
    world.setAttribute('transform', `translate(${width / 2 + 235.5 * end * slide} ${height / 2 - 117 * end * slide}) scale(${scale}) translate(${-x} -826)`);
    here.setAttribute('r', String(Math.max(7, 9 / scale)));   // never too small to find
    const dotSize = (1100 * scale) / Math.min(width, height);   // compared with the picture
    dot.style.display = last > 0 ? '' : 'none';
    dot.style.opacity = String(Math.min(last * 5, 1));
    town.style.opacity = String(last > 0 ? gsap.utils.clamp(0, 1, (dotSize - 0.2) / 0.35) : 1);
    const near = gsap.utils.clamp(0, 1, (0.16 - dotSize) / 0.07);
    logo.style.display = last > 0 && near > 0 ? '' : 'none';
    logo.style.opacity = String(near);
    for (const { el, at } of outlets) el.classList.toggle('lit', camera.step > at);

    const next = Math.round(camera.step);
    if (next === current) return;
    const forwards = next > current;
    captions.forEach((caption, i) => {
      if (i === next) gsap.fromTo(caption.children, { opacity: 0, y: forwards ? 40 : -40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out', overwrite: true });
      else gsap.to(caption.children, { opacity: 0, y: i < next ? -30 : 30, duration: current < 0 ? 0 : 0.25, overwrite: true });
    });
    current = next;
  }

  measure();
  draw();
  const zoom = gsap.timeline({
    onUpdate: draw,
    scrollTrigger: {
      trigger: section, start: 'top top', end: () => `+=${window.innerHeight * 4.6}`, pin: true, scrub: 0.5, invalidateOnRefresh: true,
      onRefresh: () => { measure(); draw(); },
    },
  });
  // A short rest at each step, so there's time to read.
  for (const step of [1, 2, 3, 4]) zoom.to(camera, { step, duration: step === 4 ? 1.6 : 1, ease: 'sine.inOut' }, '+=0.35');
  zoom.to({}, { duration: 0.35 });

  return () => {
    section.classList.remove('zooming');
    svg.setAttribute('viewBox', size);
    world.removeAttribute('transform');
    town.style.opacity = '';
    dot.style.display = logo.style.display = 'none';
    here.setAttribute('r', '10');
    for (const { el } of outlets) el.classList.add('lit');
    gsap.killTweensOf(captions.flatMap((caption) => [...caption.children]));
    gsap.set(captions.flatMap((caption) => [...caption.children]), { clearProps: 'all' });
  };
}

// A small moving picture for each belief. Each plays when it comes into view, and again under the mouse.
function playBeliefs() {
  const [decide, fair, enough] = document.querySelectorAll<SVGElement>('.beliefs svg');
  const find = (svg: SVGElement, name: string) => svg.querySelectorAll(name);

  // Two parties want one table. There's an alert, then the second is moved to the next table.
  const first = gsap.timeline()
    .set(find(decide, '.second'), { x: -66, y: 84 })
    .to(find(decide, '.second'), { x: -98, y: 34, duration: 0.7, ease: 'power2.out' }, 0.5)
    .fromTo(find(decide, '.ring'), { opacity: 1, scale: 0.6, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.9, duration: 0.7, repeat: 1, ease: 'power1.out' })
    .to(find(decide, '.second'), { x: 0, y: 0, duration: 0.9, ease: 'back.out(1.4)' });

  // The scales tip one way, then the other, and settle level.
  const second = gsap.timeline()
    .fromTo(find(fair, '.beam'), { rotation: -13, svgOrigin: '150 96' }, { rotation: 0, svgOrigin: '150 96', duration: 3, ease: 'elastic.out(1, 0.3)' }, 0.4);

  // Everything a big chain would need, and then only what you need.
  const third = gsap.timeline()
    .fromTo(find(enough, '.bit:not(.kept)'), { opacity: 1 }, { opacity: 0.12, duration: 0.4, stagger: { each: 0.07, from: 'random' } }, 0.7)
    .fromTo(find(enough, '.kept'), { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.14, duration: 0.5, stagger: 0.1, ease: 'back.out(3)' });

  const stop = new AbortController();
  [first, second, third].forEach((show, i) => {
    const card = [decide, fair, enough][i];
    show.pause(0);
    ScrollTrigger.create({ trigger: card, start: 'top 75%', once: true, onEnter: () => show.play() });
    card.parentElement!.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !show.isActive()) show.restart();
    }, { signal: stop.signal });
  });
  return () => stop.abort();
}

// With reduced motion, everything is simply there and the steps read as a list.
gsap.matchMedia().add({ motion: '(prefers-reduced-motion: no-preference)', tall: '(min-height: 540px)' }, (context) => {
  const { motion, tall } = context.conditions!;
  if (!motion) return;
  gsap.from('.ov-top > *', { ...rise, y: 36, duration: 1, stagger: 0.12 });
  // The zoom makes the page longer, so it has to be set up before the parts below it.
  const undo = tall ? zoomOut() : undefined;
  if (!tall) reveal('.zoom h2, .zoom ol');
  reveal('.beliefs > h2, .beliefs ul, .ov-end');
  const quiet = playBeliefs();
  return () => { undo?.(); quiet(); };
});
document.fonts.ready.then(() => ScrollTrigger.refresh());

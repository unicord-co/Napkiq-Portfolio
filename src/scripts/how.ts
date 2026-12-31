import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const media = gsap.matchMedia();
const steps = [...document.querySelectorAll<HTMLElement>('.step')];

// The slip fills in as the steps scroll past, and empties again on the way back up.
// With reduced motion, or on a phone, this never runs.
media.add('(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', () => {
  const lines = [...document.querySelectorAll<HTMLElement>('.slip li')];
  const state = document.querySelector<HTMLElement>('.slip-top b')!;
  const dot = document.querySelector<HTMLElement>('.slip-dot')!;
  let current = 0;

  const moveDot = (duration: number) => {
    const line = lines[current];
    gsap.to(dot, { y: line.offsetTop + line.offsetHeight / 2, duration, ease: 'power3.out', overwrite: true });
  };
  const show = (index: number) => {
    current = Math.max(index, 0);
    lines.forEach((line, i) => line.classList.toggle('blank', i > current));
    state.textContent = state.dataset.state = steps[current].dataset.state!;
    moveDot(0.6);
  };
  const settle = () => moveDot(0);

  gsap.set(dot, { visibility: 'visible' });
  show(0);
  settle();
  steps.forEach((step, i) => ScrollTrigger.create({
    trigger: step, start: 'top 58%', onEnter: () => show(i), onLeaveBack: () => show(i - 1),
  }));
  ScrollTrigger.addEventListener('refresh', settle);

  return () => {
    ScrollTrigger.removeEventListener('refresh', settle);
    lines.forEach((line) => line.classList.remove('blank'));
    state.textContent = state.dataset.state = 'Available';
  };
});

media.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('.ov-top > *, .slip', { opacity: 0, y: 36, duration: 1, stagger: 0.12, ease: 'power3.out' });

  for (const part of document.querySelectorAll('.how-steps h2, .step, .how-problems > h2, .how-problems dl > div, .ov-end')) {
    gsap.from(part.children.length ? part.children : part, {
      opacity: 0, y: 28, duration: 0.8, stagger: 0.07, ease: 'power3.out',
      scrollTrigger: { trigger: part, start: 'top 86%', once: true },
    });
  }
});

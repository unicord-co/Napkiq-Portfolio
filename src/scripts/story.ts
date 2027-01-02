import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const rise = { opacity: 0, y: 32, duration: 0.9, stagger: 0.1, ease: 'power3.out' };

// Brings each part in once, as it scrolls into view.
function reveal(parts: string) {
  for (const part of document.querySelectorAll(parts)) {
    gsap.from(part.matches('h2, p') ? part : part.children, { ...rise, scrollTrigger: { trigger: part, start: 'top 82%', once: true } });
  }
}

// Holds the founder's story still and slides it sideways while the visitor keeps scrolling down.
// The red dot rides a road shaped like the story: seven nights, then the ups and downs, then the climb.
function slideStory() {
  const section = document.querySelector<HTMLElement>('.spark')!;
  const track = section.querySelector<HTMLElement>('.track')!;
  const title = track.querySelector<HTMLElement>('h2')!;
  const rider = section.querySelector<HTMLElement>('.rider')!;
  const road = track.querySelector<SVGElement>('.road')!;
  const travelled = road.querySelector('rect')!;
  const stops = [...road.querySelectorAll('circle')];
  const beats = [...track.querySelectorAll<HTMLElement>('.beat')];
  const details = [...track.querySelectorAll<HTMLElement>('.detail')];
  const [, nights, demo, hard, today] = beats;
  section.classList.add('sideways');

  const view = () => document.documentElement.clientWidth;
  let width = 0, height = 0, edge = 0;
  const distance = () => width - view();

  // How far along the stretch between two points x is, from 0 to 1.
  const along = (x: number, from: number, to: number) => gsap.utils.clamp(0, 1, (x - from) / (to - from));

  // The height of the road at any point.
  function roadAt(x: number) {
    const week = along(x, nights.offsetLeft, demo.offsetLeft);
    const rough = along(x, hard.offsetLeft, details[0].offsetLeft + details[0].offsetWidth);
    const climb = along(x, details[1].offsetLeft - view() * 0.2, width - edge);
    const hills = (1 - Math.cos(week * 7 * 2 * Math.PI)) / 2;
    const bumps = Math.sin(rough * Math.PI) ** 0.5 * (0.7 * Math.sin(rough * 7 * Math.PI) + 0.3 * Math.sin(rough * 17 * Math.PI));
    return height * (0.83 - 0.05 * hills - 0.1 * bumps - 0.07 * climb * climb * (3 - 2 * climb));
  }

  function drawRoad() {
    road.style.width = '0';
    width = track.scrollWidth;
    height = track.offsetHeight;
    edge = title.offsetLeft;
    road.style.width = `${width}px`;
    let line = `M0 ${roadAt(0).toFixed(1)}`;
    for (let x = 3; x <= width; x += 3) line += `L${x} ${roadAt(x).toFixed(1)}`;
    for (const path of road.querySelectorAll('path')) path.setAttribute('d', line);
    stops.forEach((stop, i) => {
      const x = today.offsetLeft + (today.offsetWidth * (i + 0.5)) / stops.length;
      stop.setAttribute('cx', String(x));
      stop.setAttribute('cy', String(roadAt(x)));
    });
  }

  function ride(progress: number) {
    const screenX = edge + progress * (view() - 2 * edge);
    const x = progress * distance() + screenX;
    gsap.set(rider, { x: screenX, y: roadAt(x) });
    travelled.setAttribute('width', String(x));
    for (const stop of stops) stop.classList.toggle('lit', Number(stop.getAttribute('cx')) <= x);
    const middle = progress * distance() + view() * 0.6;
    section.classList.toggle('night', middle > hard.offsetLeft && middle < today.offsetLeft);
  }

  // Split before measuring, because splitting can change how lines wrap.
  const split = beats.map((beat) => SplitText.create(beat, { type: 'words', tag: 'span', aria: 'none' }));
  drawRoad();
  const slide = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: () => ride(slide.progress()),
    scrollTrigger: {
      trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.4, invalidateOnRefresh: true,
      onRefresh: () => ride(slide.progress()),
    },
  }).to(track, { x: () => -distance() });
  ScrollTrigger.addEventListener('refreshInit', drawRoad);
  ride(0);

  // What's on screen from the start comes in with the section. The rest comes in from the side.
  const arrive = (items: gsap.TweenTarget, trigger: HTMLElement, from: gsap.TweenVars) => gsap.from(items, {
    opacity: 0, duration: 0.8, ease: 'power3.out', ...from,
    scrollTrigger: trigger.offsetLeft < view() * 0.9
      ? { trigger: section, start: 'top 55%', once: true }
      : { trigger, containerAnimation: slide, start: 'left 90%', once: true },
  });
  arrive(title, title, { y: 40 });
  arrive(rider, title, { scale: 0, duration: 0.9, ease: 'back.out(3)' });
  beats.forEach((beat, i) => arrive(split[i].words, beat, { yPercent: 30 + i * 18, rotation: i * 1.6, transformOrigin: '0 100%', stagger: 0.07 }));
  for (const text of track.querySelectorAll<HTMLElement>('.detail p')) arrive(text, text, { y: 50 });

  return () => {
    ScrollTrigger.removeEventListener('refreshInit', drawRoad);
    split.forEach((words) => words.revert());
    section.classList.remove('sideways', 'night');
  };
}

// With reduced motion, everything is simply there and the story reads downwards.
gsap.matchMedia().add({ motion: '(prefers-reduced-motion: no-preference)', tall: '(min-height: 540px)' }, (context) => {
  const { motion, tall } = context.conditions!;
  if (!motion) return;

  gsap.from('.ov-top > *', { ...rise, y: 36, duration: 1, stagger: 0.12 });
  reveal('.outlets ol, .between > h2, .between > div');

  const [, two, both] = document.querySelectorAll('.outlets svg');

  // Two outlets: the owner runs to the other one and back, and only the one they're in is lit. It plays once.
  const [here, there] = two.querySelectorAll('.lit');
  const run = gsap.timeline({ defaults: { duration: 0.7, ease: 'power2.inOut' }, scrollTrigger: { trigger: two, start: 'top 65%', once: true }, delay: 0.7 });
  for (const [x, from, to] of [[160, here, there], [0, there, here]] as const) {
    run.to(two.querySelector('.owner'), { x }, '+=0.5').to(from, { opacity: 0 }, '<').to(to, { opacity: 1 }, '<0.15');
  }

  // With Napkiq: the second outlet lights up while the owner stays put.
  gsap.from(both.querySelectorAll('.lit')[1], {
    opacity: 0, duration: 1, delay: 1.1, ease: 'power2.inOut',
    scrollTrigger: { trigger: both, start: 'top 65%', once: true },
  });

  // The story makes the page longer, so it has to be set up before the parts below it.
  let undo: (() => void) | undefined;
  if (tall) undo = slideStory();
  else reveal('.spark h2, .spark p');

  reveal('.so-far > h2, .so-far dl, .ov-end');
  return undo;
});

// The sideways distance depends on the width of the words, so measure again once the font is in.
document.fonts.ready.then(() => ScrollTrigger.refresh());

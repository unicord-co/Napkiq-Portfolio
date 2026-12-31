import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import './faq';

gsap.registerPlugin(SplitText);
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];

// ─── Opening: the frame opens, then the navbar and the words ─────────────────
if (document.documentElement.classList.contains('opening')) {
  const frame = $('.hero-frame');
  const scene = $<HTMLImageElement>('.hero-scene');
  const words = SplitText.create('.hero h1', { type: 'words' });
  const bar = $$('.logo, .header-row nav > ul > li, .header-row > .nav-cta, .menu-button');
  const moving = [frame, scene, '.site-header', ...bar, ...words.words, '.hero .lead', '.hero-pill'];
  const round = getComputedStyle(frame).borderTopLeftRadius;
  const small = innerWidth < 900 ? '52% 24% 14%' : '46% 35% 14%'; // a small window around the lamp
  document.documentElement.classList.remove('opening'); // from() hides each part again before the next paint
  gsap.set([scene, '.site-header', words.words, '.hero .lead', '.hero-pill'], { willChange: 'transform, opacity' });

  const opening = gsap.timeline({ paused: true, defaults: { duration: 1.3, ease: 'expo.out' } })
    .from(frame, { opacity: 0, duration: 0.5, ease: 'sine.out' }, 0)
    .fromTo(frame, { clipPath: `inset(${small} round ${round})` }, { clipPath: `inset(0% 0% 0% round ${round})`, duration: 1.6, ease: 'power3.inOut' }, 0.1)
    .from(scene, { scale: 1.2, duration: 2.2, ease: 'power3.inOut' }, 0)
    .from('.site-header', { yPercent: -130 }, 1.05)
    .from(bar, { opacity: 0, y: -10, duration: 1, stagger: 0.04 }, 1.3)
    .from(words.words, { opacity: 0, y: 36, stagger: 0.07 }, 1.1)
    .from('.hero .lead', { opacity: 0, y: 24 }, 1.5)
    .from('.hero-pill', { autoAlpha: 0, y: 20 }, 1.65);

  // Wait for the photo, but not for long on a slow connection. Then start on a fresh frame, clear of setup work.
  Promise.race([scene.decode().catch(() => {}), new Promise((done) => setTimeout(done, 1000))])
    .then(() => requestAnimationFrame(() => opening.play()));
  opening.then(() => {
    gsap.set(moving, { clearProps: 'transform,opacity,visibility,willChange,clipPath' });
    words.revert();
  });
}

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

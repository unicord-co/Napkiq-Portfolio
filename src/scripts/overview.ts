import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// With reduced motion, everything is simply there.
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('.ov-top > *', { opacity: 0, y: 36, duration: 1, stagger: 0.12, ease: 'power3.out' });

  for (const part of document.querySelectorAll('.ov-why, .ov-head, .ov-people, .ov-later, .ov-end')) {
    gsap.from(part.querySelectorAll(':scope > :not(dl, ul), dl > div, ul > li'), {
      opacity: 0, y: 32, duration: 0.9, stagger: 0.07, ease: 'power3.out',
      scrollTrigger: { trigger: part, start: 'top 82%', once: true },
    });
  }

  // Each moment travels from the guest, through the table, to the team.
  for (const row of document.querySelectorAll('.moments li')) {
    const [before, after] = row.querySelectorAll('i');
    gsap.timeline({ defaults: { duration: 0.45, ease: 'power2.out' }, scrollTrigger: { trigger: row, start: 'top 84%', once: true } })
      .from(row.querySelector('.m-guest'), { opacity: 0, x: -24 })
      .from(before, { scaleX: 0, transformOrigin: '0 50%' }, '-=0.2')
      .from(row.querySelector('b'), { opacity: 0, scale: 0.7, ease: 'back.out(2)' }, '-=0.15')
      .from(after, { scaleX: 0, transformOrigin: '0 50%' }, '-=0.25')
      .from(row.querySelector('.m-team'), { opacity: 0, x: 24 }, '-=0.25');
  }
});

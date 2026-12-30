import { gsap } from 'gsap';
import type { Look } from '../lib/floor';

export const still = matchMedia('(prefers-reduced-motion: reduce)');
const secs = (n: number) => (still.matches ? 0 : n);

/** Changes one drawn table. Guests sit down or leave one after another. */
export function setTable(el: HTMLElement, look: Look) {
  const changed = el.dataset.state !== look.state;
  el.dataset.state = look.state;
  el.querySelector('.t-label')!.textContent = look.label;
  seat(el, look.guests);
  if (changed && !still.matches) {
    gsap.fromTo(el.querySelector('.top'), { scale: 0.9 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.6, ease: 'elastic.out(1, 0.5)', overwrite: true });
  }
}

export function seat(el: Element, count: number, delay = 0) {
  const guests = [...el.querySelectorAll('.guest')];
  const come = guests.slice(0, count), go = guests.slice(count);
  const base = { transformOrigin: '50% 50%', overwrite: true, delay: secs(delay) };
  if (come.length) gsap.to(come, { ...base, opacity: 1, scale: 1, duration: secs(0.4), stagger: secs(0.07), ease: 'back.out(2.5)' });
  if (go.length) gsap.to(go, { ...base, opacity: 0, scale: 0, duration: secs(0.25), stagger: secs(0.04), ease: 'power2.in' });
}

export const tableIn = (root: ParentNode, id: number) => root.querySelector<HTMLElement>(`.t[data-id="${id}"]`)!;

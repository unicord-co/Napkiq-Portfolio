import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const codes = document.querySelectorAll<HTMLButtonElement>('.codes button');
const reset = document.querySelector<HTMLButtonElement>('.try-reset')!;
const status = document.querySelector<HTMLElement>('.try [role=status]')!;
const rows = [...document.querySelectorAll<HTMLElement>('.ticket li')];

// A code adds its dish to the kitchen ticket and the bill at the same moment.
for (const code of codes) {
  code.disabled = false;
  code.addEventListener('click', () => {
    const dish = code.dataset.dish!;
    const same = rows.filter((row) => row.dataset.dish === dish);
    const isNew = same[0].hidden;
    const count = isNew ? 1 : Math.min(Number(same[0].querySelector('b')!.textContent) + 1, 99);
    for (const row of same) {
      const number = row.querySelector('b')!;
      number.textContent = String(count);
      if (isNew) {
        row.hidden = false;
        row.parentElement!.append(row);
      }
      if (calm.matches) continue;
      if (isNew) gsap.fromTo(row.children, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', overwrite: true });
      else gsap.fromTo(number, { scale: 1.7 }, { scale: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
    }
    status.textContent = `${dish}: ${count} on the kitchen ticket and the bill.`;
    reset.hidden = false;
  });
}

reset.addEventListener('click', () => {
  for (const row of rows) {
    row.hidden = row.dataset.dish !== codes[0].dataset.dish;
    row.querySelector('b')!.textContent = '1';
  }
  for (const list of document.querySelectorAll('.ticket ul')) list.prepend(list.querySelector('li:not([hidden])')!);
  codes[0].focus();
  reset.hidden = true;
  status.textContent = 'Order cleared back to one paneer tikka.';
});

// With reduced motion, everything is simply there.
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('.ov-top > *', { opacity: 0, y: 36, duration: 1, stagger: 0.12, ease: 'power3.out' });

  for (const part of document.querySelectorAll('.try-text, .tickets, .groups section, .groups-later, .ov-end')) {
    const items = part.matches('section.wrap, .try-text, .tickets') ? part.children : part.querySelectorAll('h2, li');
    gsap.from(items.length ? items : part, {
      opacity: 0, y: 30, duration: 0.85, stagger: 0.07, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: part, start: 'top 84%', once: true },
    });
  }
});

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const secs = (n: number) => (still.matches ? 0 : n);
const root = document.querySelector<HTMLElement>('#faq')!;

// ─── Open and close one answer ───────────────────────────────────────────────
for (const item of root.querySelectorAll('details')) {
  const answer = item.querySelector<HTMLElement>('.answer')!;
  const text = answer.querySelector('p')!;
  item.querySelector('summary')!.addEventListener('click', (e) => {
    e.preventDefault(); // the browser would snap it open or shut
    const opening = !item.open || item.classList.contains('closing');
    // A second click halfway through carries on from wherever the answer is now.
    if (!item.open) {
      item.open = true;
      gsap.set(answer, { height: 0 });
      gsap.set(text, { opacity: 0, y: -10 });
    }
    item.classList.toggle('closing', !opening);
    gsap.to(text, { opacity: opening ? 1 : 0, y: opening ? 0 : -10, duration: secs(opening ? 0.5 : 0.25), delay: secs(opening ? 0.08 : 0), ease: 'power2.out', overwrite: true });
    gsap.to(answer, {
      height: opening ? 'auto' : 0, duration: secs(opening ? 0.55 : 0.4), ease: opening ? 'power3.out' : 'power2.inOut', overwrite: true,
      onComplete: () => {
        if (opening) return;
        item.open = false;
        item.classList.remove('closing');
        gsap.set([answer, text], { clearProps: 'all' }); // so find-in-page can still open it
      },
    });
  });
}

// ─── Show the other questions ────────────────────────────────────────────────
const more = root.querySelector<HTMLElement>('#faq-more')!;
const button = root.querySelector<HTMLButtonElement>('.faq-button')!;
const label = button.querySelector('span')!;
const closed = label.textContent!;
const rows = [...more.children];

button.addEventListener('click', (e) => {
  const showing = button.getAttribute('aria-expanded') === 'false';
  button.setAttribute('aria-expanded', String(showing));
  label.textContent = showing ? 'Show fewer questions' : closed;
  if (showing) {
    if (!more.classList.contains('shown')) {
      more.classList.add('shown');
      gsap.set(more, { height: 0 });
      gsap.set(rows, { opacity: 0, y: 24 });
    }
    // With a keyboard, carry on from the first new question.
    if (e.detail === 0) more.querySelector('summary')!.focus({ preventScroll: true });
  }
  gsap.to(rows, { opacity: showing ? 1 : 0, y: showing ? 0 : 12, duration: secs(showing ? 0.6 : 0.25), delay: secs(showing ? 0.1 : 0), stagger: secs(showing ? 0.07 : 0), ease: 'power3.out', overwrite: true });
  gsap.to(more, {
    height: showing ? 'auto' : 0, duration: secs(showing ? 0.7 : 0.5), ease: showing ? 'power3.out' : 'power2.inOut', overwrite: true,
    onComplete: () => {
      if (showing) return;
      more.classList.remove('shown');
      gsap.set([more, ...rows], { clearProps: 'all' });
      // A long list closing can leave the button above the screen.
      if (button.getBoundingClientRect().top < 0) button.scrollIntoView({ block: 'center' });
    },
  });
});

// ─── Arrive on scroll ────────────────────────────────────────────────────────
if (!still.matches) {
  gsap.from(root.querySelectorAll('.faq-side > *, .faq-list > details, .faq-button'), {
    opacity: 0, y: 32, duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity',
    scrollTrigger: { trigger: root, start: 'top 78%', once: true },
  });
}

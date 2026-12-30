import { gsap } from 'gsap';
import { outlets, states, tally, layout, FRANCHISE } from '../lib/floor';
import { setTable, tableIn, still } from './plan';

const root = document.querySelector<HTMLElement>('#outlets')!;
const floor = root.querySelector<HTMLElement>('.outlet-floor')!;
const side = root.querySelector<HTMLElement>('.outlet-side')!;
const say = root.querySelector<HTMLElement>('#outlet-say')!;
const places = [...root.querySelectorAll<HTMLButtonElement>('.place')];
const roles = [...root.querySelectorAll<HTMLInputElement>('[name=role]')];
let current = 0;

function open(i: number) {
  current = i;
  places.forEach((p, n) => p.setAttribute('aria-pressed', String(n === i)));
  const duration = still.matches ? 0 : 0.8;
  for (const { id } of layout) {
    const el = tableIn(floor, id), spot = outlets[i].spots[id];
    if (!spot) { gsap.to(el, { autoAlpha: 0, scale: 0.5, duration: duration / 2, overwrite: true }); continue; }
    const [x, y, state, guests = 0] = spot;
    gsap.to(el, { left: `${x}%`, top: `${y}%`, autoAlpha: 1, scale: 1, duration, ease: 'power3.inOut', overwrite: true });
    setTable(el, { state, label: states[state].label, guests });
  }
}
const status = (i: number) => {
  const t = tally(i);
  return `${outlets[i].name}: ${t.seated} seated, ${t.free} free${t.attention ? `, ${t.attention} needs you` : ''}.`;
};

function setRole(role: string) {
  const franchise = role === 'franchise';
  side.classList.toggle('locked', franchise);
  places.forEach((p, i) => {
    p.disabled = franchise && i !== FRANCHISE;
    p.querySelector('.place-now')!.textContent = p.disabled ? 'Not theirs to see' : `${tally(i).seated} seated, ${tally(i).free} free`;
  });
  for (const dd of root.querySelectorAll<HTMLElement>('.rights dd')) dd.textContent = dd.dataset[role]!;
  if (!still.matches) gsap.from(root.querySelectorAll('.rights dd'), { x: 16, autoAlpha: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out', overwrite: true });
  if (franchise) open(FRANCHISE);
  say.textContent = franchise ? `Franchise owner. ${status(FRANCHISE)} Other outlets are hidden.` : `Owner. All ${outlets.length} outlets. ${status(current)}`;
}

places.forEach((p, i) => { p.disabled = false; p.onclick = () => { open(i); say.textContent = status(i); }; });
roles.forEach((r) => { r.disabled = false; r.onchange = () => setRole(r.value); });
// Browsers can restore the last choice after a reload.
const kept = roles.find((r) => r.checked)!.value;
if (kept !== 'owner') setRole(kept);

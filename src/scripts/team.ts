import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const team = document.querySelector<HTMLElement>('.team')!;
const all = (selector: string) => [...team.querySelectorAll<HTMLElement>(selector)];
const one = (selector: string) => team.querySelector<HTMLElement>(selector)!;

// Otherwise the page is plain, with everyone simply listed.
gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 500px)', () => {
  team.classList.add('play', 'ready');
  const people = all('li .cut'), infos = all('.info'), giants = all('.giant'), dots = all('.dot');
  const you = one('.you'), table = one('.table'), end = one('.end'), h1 = one('h1');

  // Everything is measured, so it fits every screen: how big people are in the group, how far apart, and how far the table rises.
  const size = { vw: 0, off: 0, three: 0, gap3: 0, four: 0, gap4: 0, rise: 0 };
  const measure = () => {
    const vw = team.clientWidth, curve = Math.min(vw * 0.06, one('.stage').clientHeight * 0.07);
    const t = Math.max(...infos.map((info) => info.offsetHeight)) + curve + 14;
    team.style.setProperty('--t', `${t}px`);
    const fig = people[0].offsetHeight, wide = people[0].offsetWidth, head = wide * 0.42;
    const title = h1.firstElementChild!.getBoundingClientRect().height * (vw < 720 ? 2 : 1);
    const rise = Math.max(0, end.offsetHeight + curve - 10 - t);
    const three = Math.min((fig - title - 36) / fig, (vw * 0.31) / head);
    const heading = innerHeight >= innerWidth ? end.firstElementChild!.clientHeight + 16 : 0;
    const four = Math.min((fig - rise - heading) / fig, (vw * 0.235) / head);
    // On upright screens the last heading sits in the middle of the space above the group.
    const above = one('.stage').clientHeight - end.offsetHeight - curve - fig * four - 70;
    team.style.setProperty('--lift', `${curve + fig * four + Math.max(8, (above - end.firstElementChild!.clientHeight) / 2)}px`);
    team.style.setProperty('--room', `${fig * (1 - three)}px`);
    Object.assign(size, { vw, off: (vw + wide) / 2, three, gap3: Math.min(vw * 0.31, wide * three * 0.78), four, gap4: Math.min(vw * 0.235, wide * four * 0.78), rise });
  };
  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);

  const [aniket, prathamesh, harsh] = people;
  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut', duration: 1 },
    scrollTrigger: { trigger: team, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
  });

  // 1. Everyone is at the table. Then the other two step aside and the first person comes forward.
  tl.fromTo(aniket, { x: 0, scale: () => size.three }, { x: 0, scale: 1 }, 0.3)
    .fromTo(prathamesh, { x: () => -size.gap3, scale: () => size.three }, { x: () => -size.off, scale: () => size.three, ease: 'power2.in' }, 0.3)
    .fromTo(harsh, { x: () => size.gap3, scale: () => size.three }, { x: () => size.off, scale: () => size.three, ease: 'power2.in' }, 0.3)
    .to([h1, '.hello'], { opacity: 0, y: -40, duration: 0.45 }, 0.3);

  // 2. One after the other: the name rolls past behind, the words land on the table, and a dot grows into the next colour.
  const turn = 2.6;
  people.forEach((person, i) => {
    const at = 0.3 + i * turn;
    if (i) {
      tl.to(people[i - 1], { x: () => -size.off, rotation: -6, ease: 'power2.in', duration: 0.8 }, at - 0.1)
        .fromTo(person, { x: () => size.off, scale: 1, rotation: 6 }, { x: 0, scale: 1, rotation: 0, ease: 'power3.out', immediateRender: false }, at + 0.3);
    }
    tl.fromTo(giants[i], { x: () => size.vw }, { x: () => -giants[i].offsetWidth, ease: 'none', duration: 2.9 }, at + 0.25)
      .fromTo(infos[i], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, at + 0.65)
      .to(infos[i], { opacity: 0, y: -30, duration: 0.3, ease: 'power2.in' }, at + turn - 0.1)
      .to(dots[i], { scale: 1, ease: 'power2.in' }, at + turn - 0.1);
  });

  // 3. Everyone comes back to the table, and there is one place left.
  const last = 0.3 + 3 * turn;
  const place = (n: number) => () => n * size.gap4;
  const back = { y: () => -size.rise, scale: () => size.four, rotation: 0 };
  tl.to(harsh, { x: place(1.5), ...back }, last + 0.2)
    .fromTo(prathamesh, { x: () => -size.off, scale: 1, rotation: 0 }, { x: place(-1.5), ...back, immediateRender: false }, last + 0.3)
    .fromTo(aniket, { x: () => -size.off, scale: 1, rotation: 0 }, { x: place(-0.5), ...back, immediateRender: false }, last + 0.2)
    .to(table, { y: () => -size.rise }, last + 0.2)
    .fromTo(end.children, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' }, last + 0.7)
    .set(end, { opacity: 1 }, last + 0.69)
    .fromTo(you, { x: place(0.5), y: () => -size.rise, scale: 0, opacity: 1 }, { scale: () => size.four, duration: 0.6, ease: 'back.out(1.7)' }, last + 1)
    .to({}, { duration: 0.35 });

  // On arrival, they pop up from behind the table one by one.
  gsap.from([aniket, prathamesh, harsh].map((person) => person.firstElementChild), { yPercent: 105, duration: 1.1, stagger: 0.14, ease: 'back.out(1.2)', delay: 0.15 });
  gsap.from(h1.children, { yPercent: 60, opacity: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out' });

  // With the keyboard, the button can be reached from anywhere, so take the page to it.
  const show = () => scrollTo({ top: team.offsetTop + team.offsetHeight - innerHeight, behavior: 'instant' });
  end.addEventListener('focusin', show);
  return () => {
    team.classList.remove('play', 'ready');
    end.removeEventListener('focusin', show);
    ScrollTrigger.removeEventListener('refreshInit', measure);
  };
});
document.fonts.ready.then(() => ScrollTrigger.refresh());

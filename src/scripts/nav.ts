// Navbar dropdowns: open on hover with a mouse, and on click, tap or keyboard.
const buttons = [...document.querySelectorAll<HTMLButtonElement>('.site-header nav button')];
const open = (button?: HTMLButtonElement) => buttons.forEach((b) => b.setAttribute('aria-expanded', String(b === button)));
let mouse = false;

for (const button of buttons) {
  const item = button.closest('li')!;
  item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(button); });
  item.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') open(); });
  item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget as Node | null)) open(); });
  item.querySelector('.menu')!.addEventListener('click', () => open());
  button.addEventListener('pointerdown', (e) => { mouse = e.pointerType === 'mouse'; });
  button.addEventListener('click', (e) => {
    // Hovering has already opened it, so a mouse click must not close it again. A keyboard click has detail 0.
    const hovered = mouse && e.detail > 0;
    open(hovered || button.getAttribute('aria-expanded') === 'false' ? button : undefined);
  });
}
document.addEventListener('pointerdown', (e) => { if (!(e.target as Element).closest('.site-header nav')) open(); });
document.addEventListener('keydown', (e) => {
  const button = buttons.find((b) => b.getAttribute('aria-expanded') === 'true');
  if (e.key !== 'Escape' || !button) return;
  if (button.closest('li')!.contains(document.activeElement)) button.focus();
  open();
});

// The page is built ahead of time, so keep the footer's year right between builds.
document.getElementById('year')!.textContent = String(new Date().getFullYear());

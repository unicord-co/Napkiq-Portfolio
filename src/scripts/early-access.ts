// The early access form: shows it in two steps, checks the answers and sends them.
const form = document.querySelector<HTMLFormElement>('#request')!;
const formError = document.getElementById('form-error')!;
const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const fields = [...form.querySelectorAll<Field>('[data-error]')];
// The server sleeps when idle and can take a minute to wake, so wake it as the page opens.
if (form.dataset.endpoint) fetch(new URL('/api/health', form.dataset.endpoint), { mode: 'no-cors' }).catch(() => {});
form.noValidate = true; // our own messages replace the browser's

// Shows or clears the message for one field. Returns true when it is valid.
function check(field: Field) {
  const box = field.closest('.field')!;
  const id = `${field.name}-error`;
  const ok = field.validity.valid && (!field.required || field.value.trim() !== '');
  let msg = document.getElementById(id);
  if (ok) msg?.remove();
  else if (!msg) {
    msg = document.createElement('p');
    msg.id = id;
    msg.className = 'field-error';
    msg.textContent = field.dataset.error!;
    box.append(msg);
  }
  for (const f of box.querySelectorAll<Field>('[data-error]')) {
    f.toggleAttribute('aria-invalid', !ok);
    if (!ok) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', id); }
    else f.removeAttribute('aria-describedby');
  }
  return ok;
}

// The two steps
const steps = [...form.querySelectorAll<HTMLElement>('.group')];
const stepCount = document.getElementById('step-count')!;
const back = document.getElementById('back')!;
let step = 0;
function showStep(n: number) {
  step = n;
  steps.forEach((s, i) => { s.hidden = i !== n; });
  form.dataset.step = String(n + 1);
  stepCount.hidden = false;
  stepCount.textContent = `Step ${n + 1} of ${steps.length}`;
  back.hidden = n === 0;
  button.textContent = n < steps.length - 1 ? 'Continue' : 'Request early access';
  formError.textContent = '';
}
function goTo(n: number) {
  showStep(n);
  form.scrollIntoView({ block: 'nearest' });
  steps[n].querySelector('h2')!.focus();
}
showStep(0);
back.addEventListener('click', () => {
  if (button.getAttribute('aria-disabled') !== 'true') goTo(step - 1);
});

// Once a field has an error, clear it as soon as it's fixed.
form.addEventListener('input', (e) => {
  const f = e.target as Field;
  if (f.hasAttribute('aria-invalid')) check(f);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (button.getAttribute('aria-disabled') === 'true') return;
  formError.textContent = '';
  const bad = fields.filter((f) => steps[step].contains(f) && !check(f));
  if (bad.length) return bad[0].focus();
  if (step < steps.length - 1) return goTo(step + 1);

  const endpoint = form.dataset.endpoint;
  if (!endpoint) {
    formError.textContent = 'This form isn’t connected yet, so your request was not sent.';
    return;
  }
  button.setAttribute('aria-disabled', 'true');
  button.textContent = 'Sending…';
  const wait = document.getElementById('form-wait')!;
  const slow = setTimeout(() => { wait.textContent = 'Still sending. It can take up to a minute, so please keep this page open.'; }, 4000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(90000),
    });
    if (!res.ok) throw new Error(String(res.status));
    form.hidden = true;
    document.getElementById('done')!.hidden = false;
    document.getElementById('done-title')!.focus();
  } catch {
    formError.textContent = 'We couldn’t confirm that your request was sent. Check your connection and try again. Your answers are still here.';
  } finally {
    clearTimeout(slow);
    wait.textContent = '';
    button.removeAttribute('aria-disabled');
    button.textContent = 'Request early access';
  }
});

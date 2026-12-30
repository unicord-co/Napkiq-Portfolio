import { tables as seed, states, describe, type Table, type State } from '../lib/floor';
import { setTable, tableIn, still } from './plan';

const el = (id: string) => document.getElementById(id)!;
const floor = el('floor');
let tables: Table[] = structuredClone(seed);
let current = 4;
const get = (id: number) => tables.find((t) => t.id === id)!;

type Action = [label: string, run: (t: Table) => string];
const set = (t: Table, state: State, info = '', guests = 0, preorder?: string) => Object.assign(t, { state, info, guests, preorder });

const checkIn: Action = ['Check in guests', (t) => {
  const food = t.preorder;
  set(t, 'occupied', 'Guests just seated.', t.seats);
  return food ? `Checked in. Kitchen ticket sent: ${food}.` : 'Checked in. The table is now occupied.';
}];

const actions: Record<State, Action[]> = {
  available: [['Block this table', (t) => { set(t, 'blocked', 'Closed by staff.'); return 'Blocked. Guests can’t book it for now.'; }]],
  held: [['See the guest finish booking', (t) => { set(t, 'reserved', 'Party of 2, due at 10:15 pm.'); return 'Booked. The table is now reserved.'; }]],
  reserved: [checkIn],
  occupied: [['Settle the bill', (t) => { set(t, 'available'); return 'Bill settled. The table is free again.'; }]],
  conflict: [
    ['Move Farhan’s party', (t) => {
      const free = tables.find((o) => o.state === 'available' && o.seats >= 4);
      if (!free) return 'No free table is big enough. Try another option.';
      set(free, 'reserved', `Farhan, party of 4, moved from table ${t.id}. Due now.`);
      set(t, 'occupied', 'Meera’s party is still seated. Nobody is waiting.', 4);
      return `Farhan’s party moved to table ${free.id}.`;
    }],
    ['Ask Farhan to wait', (t) => { set(t, 'occupied', 'Meera’s party is still seated. Farhan’s party is waiting.', 4); return 'Noted. Farhan’s party will wait.'; }],
    ['Give Meera more time', (t) => { set(t, 'occupied', 'Meera’s party has more time.', 4); return 'Meera’s table has more time.'; }],
  ],
  blocked: [['Unblock this table', (t) => { set(t, 'available'); return 'Unblocked. Guests can book it again.'; }]],
  late: [checkIn, ['Mark as no-show', (t) => { set(t, 'available'); return 'Marked as a no-show. The table is free again.'; }]],
};

function render(status = '') {
  for (const t of tables) {
    const b = tableIn(floor, t.id);
    setTable(b, { state: t.state, label: states[t.state].label, guests: t.guests });
    b.setAttribute('aria-pressed', String(t.id === current));
  }
  const t = get(current);
  el('panel-state').textContent = states[t.state].label;
  el('panel-state').dataset.state = t.state;
  el('panel-title').textContent = `Table ${t.id}`;
  el('panel-meta').textContent = `Seats ${t.seats}, ${t.zone}`;
  el('panel-info').textContent = describe(t);
  el('panel-pre').hidden = !t.preorder;
  el('panel-pre').textContent = t.preorder ? `Ordered ahead: ${t.preorder}.` : '';
  el('panel-status').textContent = status;
  el('panel-actions').replaceChildren(...actions[t.state].map(([label, run]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = () => {
      render(run(t));
      // The pressed button is gone, so keep keyboard users in the panel.
      el('panel-title').focus({ preventScroll: true });
    };
    return b;
  }));
}

floor.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('.t');
  if (!b) return;
  current = Number(b.dataset.id);
  const t = get(current);
  render();
  el('panel-announce').textContent = `Table ${t.id}, ${states[t.state].label.toLowerCase()}. ${describe(t)}`;
  el('panel').scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
});
el('reset').hidden = false;
el('reset').onclick = () => { tables = structuredClone(seed); current = 4; render('Demo reset.'); };
render();

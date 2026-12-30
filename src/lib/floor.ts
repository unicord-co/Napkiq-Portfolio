// One example floor, drawn in code and shared by the hero, the table 4 story and the demo.
export type State = 'available' | 'held' | 'reserved' | 'occupied' | 'conflict' | 'blocked' | 'late';
export type Shape = 'round' | 'square' | 'wide';

/** What a table looks like at one moment. */
export interface Look { state: State; label: string; guests: number }

export const states: Record<State, { label: string; meaning: string }> = {
  available: { label: 'Available', meaning: 'Free. Anyone can book it.' },
  held: { label: 'Held', meaning: 'Someone’s booking it right now, so nobody else can.' },
  reserved: { label: 'Reserved', meaning: 'Booked, and the guests are on their way.' },
  occupied: { label: 'Occupied', meaning: 'Guests are at the table.' },
  conflict: { label: 'Conflict', meaning: 'One party’s still seated, and the next is due.' },
  blocked: { label: 'Blocked', meaning: 'Your staff have closed it for now.' },
  late: { label: 'Late', meaning: 'The booking time has passed, and nobody’s here.' },
};
export const order = Object.keys(states) as State[];

/** x and y are percentages of the floor. */
export const layout: { id: number; seats: number; shape: Shape; x: number; y: number }[] = [
  { id: 1, seats: 2, shape: 'round', x: 13, y: 16 },
  { id: 2, seats: 2, shape: 'round', x: 37, y: 16 },
  { id: 3, seats: 4, shape: 'square', x: 62, y: 16 },
  { id: 6, seats: 4, shape: 'square', x: 87, y: 16 },
  { id: 4, seats: 4, shape: 'square', x: 17, y: 48 },
  { id: 5, seats: 6, shape: 'wide', x: 51, y: 48 },
  { id: 7, seats: 4, shape: 'square', x: 85, y: 48 },
  { id: 8, seats: 6, shape: 'wide', x: 22, y: 80 },
  { id: 9, seats: 2, shape: 'round', x: 56, y: 80 },
  { id: 10, seats: 2, shape: 'round', x: 83, y: 80 },
];

// ─── Hero: a Saturday from 6 pm to 11 pm. Times are minutes after 6 pm. ───────
type Change = [from: number, state: State, label?: string, guests?: number];
const saturday: Record<number, Change[]> = {
  1: [[0, 'available'], [50, 'occupied', 'Kabir', 2], [170, 'available']],
  2: [[0, 'reserved', 'Anita'], [160, 'occupied', 'Anita', 2], [270, 'available']],
  3: [[0, 'available'], [20, 'occupied', 'Dev', 3], [110, 'available'], [155, 'occupied', 'Sana', 4], [280, 'available']],
  4: [[0, 'reserved', 'Meera'], [120, 'occupied', 'Meera', 4], [210, 'conflict', 'Conflict', 4], [225, 'occupied', 'Farhan', 4]],
  5: [[0, 'reserved', 'Joseph'], [180, 'occupied', 'Joseph', 6]],
  6: [[0, 'reserved', 'Zoya'], [75, 'late', 'Late'], [95, 'occupied', 'Zoya', 4], [215, 'available']],
  7: [[0, 'available'], [130, 'held'], [140, 'reserved', 'Arjun'], [195, 'occupied', 'Arjun', 3], [290, 'available']],
  8: [[0, 'reserved', 'Rohan'], [90, 'occupied', 'Rohan', 6], [220, 'available']],
  9: [[0, 'available'], [60, 'occupied', 'Leela', 2], [165, 'available'], [185, 'occupied', 'Imran', 2], [285, 'available']],
  10: [[0, 'blocked'], [100, 'available'], [140, 'occupied', 'Neha', 2], [260, 'available']],
};
export const START = 150; // 8:30 pm

export function at(id: number, minute: number): Look {
  const [, state, label, guests] = saturday[id].findLast(([from]) => from <= minute)!;
  return { state, label: label ?? states[state].label, guests: guests ?? 0 };
}
export const clock = (minute: number) => `${6 + Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`;
export function summary(minute: number) {
  const now = layout.map((t) => at(t.id, minute));
  const seated = now.filter((l) => l.guests > 0).length;
  const free = now.filter((l) => l.state === 'available').length;
  return `${seated} seated, ${free} free`;
}

// ─── Outlets: one owner, three made-up places ────────────────────────────────
type Spot = [x: number, y: number, state: State, guests?: number];
export const outlets: { name: string; spots: Record<number, Spot> }[] = [
  { name: 'Station Road', spots: {
    1: [13, 16, 'occupied', 2], 2: [37, 16, 'reserved'], 3: [62, 16, 'occupied', 3], 6: [87, 16, 'available'],
    4: [17, 48, 'conflict', 4], 5: [51, 48, 'occupied', 6], 7: [85, 48, 'occupied', 4],
    8: [22, 80, 'occupied', 5], 9: [56, 80, 'reserved'], 10: [83, 80, 'occupied', 2],
  } },
  { name: 'Lake View', spots: {
    5: [24, 16, 'occupied', 5], 2: [59, 16, 'available'], 6: [86, 16, 'late'],
    8: [50, 48, 'reserved'],
    4: [16, 80, 'occupied', 4], 9: [50, 80, 'occupied', 2], 7: [84, 80, 'available'],
  } },
  { name: 'College Gate', spots: {
    1: [18, 27, 'available'], 3: [50, 27, 'occupied', 2], 6: [82, 27, 'occupied', 4],
    4: [18, 69, 'available'], 10: [50, 69, 'held'], 9: [82, 69, 'occupied', 2],
  } },
];
export const FRANCHISE = 1; // the outlet the example franchise owner runs
export function tally(i: number) {
  const now = Object.values(outlets[i].spots);
  return {
    seated: now.filter(([, , , guests]) => guests).length,
    free: now.filter(([, , state]) => state === 'available').length,
    attention: now.filter(([, , state]) => state === 'conflict' || state === 'late').length,
  };
}

// ─── Demo: the same floor at 9:30 pm ─────────────────────────────────────────
export interface Table {
  id: number;
  seats: number;
  state: State;
  guests: number;
  zone: 'AC' | 'Non-AC' | 'Outdoor';
  info: string;      // who or what is at the table
  preorder?: string; // food ordered ahead
}
export const tables: Table[] = [
  { id: 1, seats: 2, zone: 'AC', state: 'occupied', guests: 2, info: 'A party of 2, here since 8:50 pm.' },
  { id: 2, seats: 2, zone: 'AC', state: 'held', guests: 0, info: 'Someone’s booking this table right now. Nobody else can take it.' },
  { id: 3, seats: 4, zone: 'AC', state: 'available', guests: 0, info: '' },
  { id: 6, seats: 4, zone: 'Non-AC', state: 'late', guests: 0, info: 'Anita’s party of 4 was due at 9:10 pm. They’re still not here.' },
  { id: 4, seats: 4, zone: 'AC', state: 'conflict', guests: 4, info: 'Meera’s party is still on dessert. Farhan’s party of 4 has this table for 9:30 pm, and it’s 9:30.' },
  { id: 5, seats: 6, zone: 'AC', state: 'reserved', guests: 0, info: 'It’s a birthday. Joseph’s party of 6 is due at 9:45 pm.', preorder: '2 paneer tikka, 1 dal makhani, 6 butter naan' },
  { id: 7, seats: 4, zone: 'Non-AC', state: 'available', guests: 0, info: '' },
  { id: 8, seats: 6, zone: 'Non-AC', state: 'occupied', guests: 6, info: 'Rohan’s family of 6, here since 8:40 pm.' },
  { id: 9, seats: 2, zone: 'Outdoor', state: 'reserved', guests: 0, info: 'A party of 2, due at 10:00 pm.' },
  { id: 10, seats: 2, zone: 'Outdoor', state: 'blocked', guests: 0, info: 'Your staff closed it for cleaning.' },
];
export const describe = (t: Table) => t.info || 'Clean, free and ready for the next guests.';

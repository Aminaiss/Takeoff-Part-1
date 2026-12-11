/* Money, dates and privacy rules for the prototype. Pure functions: easy to move to a real backend later. */
import { BOOKED, CHALET, DEPART, M5, PEAK_TERMS, TIMELINE } from './data';
import type { DemoState, Payday, Profile } from './state';

export const gbp = (n: number) => {
  n = Math.round(n * 100) / 100;
  return '£' + (Number.isInteger(n) ? n.toLocaleString('en-GB') : n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
};
export const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const today = (S: DemoState) => Date.parse(TIMELINE[S.t].d);
export const daysToGo = (S: DemoState) => Math.round((DEPART - today(S)) / 864e5);

export function payDay(y: number, m: number, pd: Payday) {
  if (pd === 'Last Friday') {
    const d = new Date(Date.UTC(y, m + 1, 0));
    while (d.getUTCDay() !== 5) d.setUTCDate(d.getUTCDate() - 1);
    return d;
  }
  return new Date(Date.UTC(y, m, { '1st': 1, '15th': 15, '28th': 28 }[pd]));
}
export const instDates = (p: { n: number; payday: Payday }, months = M5) => months.slice(months.length - p.n).map(([y, m]) => payDay(y, m, p.payday));

export function money(S: DemoState, p: { n: number }) {
  const share = CHALET.price / S.trip.places;
  return { share, dep: share * PEAK_TERMS.depositPct, inst: (share * (1 - PEAK_TERMS.depositPct)) / p.n };
}

/** One member's own progress. Only that member (and Peak) ever sees this. */
export function stateAt(S: DemoState, p: Profile) {
  const now = today(S); const ds = instDates(p);
  let paid = ds.filter(d => d.getTime() <= now).length; let retry = false;
  if (S.failed && S.t === 3 && paid > 0) { paid--; retry = true; }
  const m = money(S, p);
  return { paid, retry, days: daysToGo(S), ds, m, amount: Math.min(m.share, m.dep + m.inst * paid), packed: Math.round((5 * paid) / p.n) };
}

/** Peak's cancellation scale applied to one share. */
export function dropCalc(days: number, paid: number, share: number) {
  const band = PEAK_TERMS.scale.find(b => days >= b.minDays)!;
  const charge = band.pct === null ? share * PEAK_TERMS.depositPct : share * band.pct;
  return { charge, label: band.label, canTransfer: days >= PEAK_TERMS.transferCutoffDays, keep: Math.max(0, paid - charge), owe: Math.max(0, charge - paid) };
}

/* ---------- groups seen by Peak ---------- */
type Member = { nm: string; p: { n: number; payday: Payday }; retry?: boolean };
export interface Group { id: string; name: (S: DemoState) => string; prop: string; dates: string; total: number; balance: string; months: [number, number][]; org: string; joining?: { joined: number; places: number }; mem: (S: DemoState) => Member[] }
const mk = (names: string[], ns: number[], pds: Payday[], retryIdx = -1): Member[] => names.map((nm, i) => ({ nm, p: { n: ns[i], payday: pds[i] }, retry: i === retryIdx }));

export const GROUPS: Group[] = [
  { id: 'h', name: S => S.trip.name, prop: 'Chalet Edelweiss, Tignes', dates: '12–19 Feb 2028', total: 6000, balance: '4 Dec 2027', months: M5, org: 'Hannah',
    mem: S => [{ nm: 'Hannah', p: S.profiles.h }, { nm: 'Chloe', p: S.profiles.c },
      ...mk(['Arjun', 'Priya', 'Tom', 'Mia', 'Sam', 'Leah', 'Rosie', 'Ben'], [5, 5, 3, 5, 2, 5, 4, 1], ['28th', '1st', 'Last Friday', '28th', '15th', '28th', '1st', '28th'], 2)] },
  { id: 'm', name: () => 'Morgan family', prop: 'Apartment, Les Arcs 1950', dates: '3–10 Jan 2028', total: 4400, balance: '25 Oct 2027', months: [[2027, 6], [2027, 7], [2027, 8]], org: 'Gareth',
    mem: () => mk(['Gareth', 'Ffion', 'Owen', 'Seren', 'Rhys', 'Cerys', 'Dylan', 'Elin'], [3, 3, 2, 3, 1, 3, 2, 3], ['28th', '1st', '15th', '28th', '28th', 'Last Friday', '1st', '15th']) },
  { id: 'u', name: () => 'University ski club', prop: 'Chalet Lodge, Val Thorens', dates: '19–26 Feb 2028', total: 9800, balance: '11 Dec 2027', months: M5, org: 'Kofi', joining: { joined: 11, places: 14 },
    mem: () => mk(['Kofi', 'Ana', 'Ella', 'Finn', 'Grace', 'Hugo', 'Isla', 'Jack', 'Lena', 'Max', 'Nina'], [5, 4, 5, 3, 5, 5, 2, 5, 4, 5, 5], ['28th', '15th', '1st', '28th', 'Last Friday', '28th', '15th', '1st', '28th', '15th', '28th']) },
  { id: 'c', name: () => 'Clarke 40th', prop: 'Chalet Alpage, La Plagne', dates: '5–12 Mar 2028', total: 5400, balance: '25 Dec 2027', months: M5, org: 'Jess',
    mem: () => mk(['Jess', 'Dan', 'Priti', 'Marcus', 'Alice', 'Will'], [5, 5, 4, 5, 3, 5], ['28th', '1st', '15th', '28th', '28th', 'Last Friday'], 1) },
];

export function mState(S: DemoState, g: Group, m: Member) {
  const places = g.joining ? g.joining.places : g.mem(S).length; const share = g.total / places;
  const ds = instDates(m.p, g.months); const now = today(S);
  let paid = ds.filter(d => d.getTime() <= now).length; let retry = false;
  if ((m.nm === 'Chloe' && S.failed && S.t === 3 && paid > 0) || (m.retry && S.t === 3 && paid > 0)) { paid--; retry = true; }
  if (g.joining) paid = 0;
  const dep = share * PEAK_TERMS.depositPct, inst = (share * (1 - PEAK_TERMS.depositPct)) / m.p.n;
  return { share, ds, paid, retry, dep, inst, amount: dep + inst * paid, next: ds[paid], cancelled: !!S.cancelled[g.id + m.nm], done: paid >= m.p.n };
}

export function gStats(S: DemoState, g: Group) {
  const ms = g.mem(S).map(m => ({ m, s: mState(S, g, m) })).filter(x => !x.s.cancelled);
  const rec = ms.reduce((a, x) => a + x.s.amount, 0); const now = today(S);
  const due30 = ms.reduce((a, x) => a + x.s.ds.filter((d, i) => i >= x.s.paid && d.getTime() <= now + 30 * 864e5).length * x.s.inst, 0);
  const retry = ms.filter(x => x.s.retry).length;
  const status: [string, 'ok' | 'att' | 'done'] = g.joining
    ? (S.held[g.id] ? ['Hold extended', 'ok'] : ['Joining · ' + (g.joining.places - g.joining.joined) + ' places open', 'att'])
    : retry ? [retry + ' payment retrying', 'att'] : ms.every(x => x.s.done) ? ['Paid in full', 'done'] : ['On track', 'ok'];
  return { ms, rec, due30, retry, status, pct: Math.round((rec / g.total) * 100), toCome: g.total - rec };
}

/** The only figure the group ever sees: the whole trip as a percentage. */
export const funded = (S: DemoState) => (S.complete ? gStats(S, GROUPS[0]).pct : 18);
export const journey = (S: DemoState) => {
  const now = Date.parse(TIMELINE[S.complete ? S.t : 0].d);
  return Math.max(0, Math.min(100, Math.round(((now - BOOKED) / (DEPART - BOOKED)) * 100)));
};

/* ---------- requests: organiser approves first, then Peak acts ---------- */
export function orgRequests(S: DemoState) {
  const l: [string, string, string, string][] = [
    ['r1', 'Hand over a place', 'Priya would like to hand her place to Rosie Clarke.', 'Peak then changes the name. £25 fee, paid by Priya.'],
    ['r2', 'Replacement', 'Leah gave her place back. Jo Patel from your standby list can take it.', 'Jo pays from now on, on her own paydays.'],
  ];
  if (S.drop.sent) l.unshift(['r3', 'Hand over a place', `Chloe would like to hand her place to ${S.drop.nominee || 'a friend'}.`, 'Peak then changes the name. £25 fee, paid by Chloe.']);
  return l;
}
export function peakRequests(S: DemoState) {
  const L: { id: string; type: string; who: string; detail: string; act: string; org?: 'ok' | 'no' }[] = [];
  if (S.drop.done) L.push({ id: 'r4', type: S.drop.opt === 'A' ? 'Transfer' : S.drop.opt === 'B' ? 'Place returned' : 'Cancellation', who: 'Hannah (organiser)', detail: `New organiser: ${S.drop.successor}.${S.drop.opt === 'A' ? ' Place goes to ' + S.drop.nominee + '.' : ''}`, act: 'Confirm', org: 'ok' });
  if (S.drop.sent) L.push({ id: 'r3', type: 'Transfer', who: `Chloe → ${S.drop.nominee || 'friend'}`, detail: 'Hand over a place · £25 fee · before the 5 Feb cut-off', act: 'Change the name', org: S.req.r3 });
  L.push({ id: 'r1', type: 'Transfer', who: 'Priya → Rosie Clarke', detail: 'Hand over a place · £25 fee · before the 5 Feb cut-off', act: 'Change the name', org: S.req.r1 });
  L.push({ id: 'r2', type: 'Replacement', who: 'Leah → Jo Patel (standby)', detail: 'Leah gave her place back. Jo takes over the place and future payments.', act: 'Confirm replacement', org: S.req.r2 });
  return L;
}

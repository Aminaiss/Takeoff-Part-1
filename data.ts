/* Sample data for the Takeoff × Peak Retreats prototype.
   Everything here is demo data. Peak's real terms are in PEAK_TERMS. */

// Replace with a photo Peak Retreats has supplied before showing this outside the team.
export const CHALET_IMG = '/chalet-sample.jpg';

export const PEAK_TERMS = {
  depositPct: 0.25,
  balance: '10 weeks before departure',
  hold: '7 days',
  transferFee: 25,
  transferCutoffDays: 7,
  // Cancellation scale applied to one member's share
  scale: [
    { minDays: 42, pct: null, label: 'More than 42 days before' }, // deposit share only
    { minDays: 28, pct: 0.45, label: '41 to 28 days' },
    { minDays: 14, pct: 0.6, label: '27 to 14 days' },
    { minDays: 9, pct: 0.75, label: '13 to 9 days' },
    { minDays: -999, pct: 1, label: '8 days or less' },
  ],
};

export const CHALET = { name: 'Chalet Edelweiss', resort: 'Tignes 1800', price: 6000, sleeps: 10 };

export const TIMELINE = [
  { d: '2027-06-20', l: '20 Jun 2027' },
  { d: '2027-07-28', l: '28 Jul' },
  { d: '2027-08-28', l: '28 Aug' },
  { d: '2027-09-28', l: '28 Sep' },
  { d: '2027-10-28', l: '28 Oct' },
  { d: '2027-11-28', l: '28 Nov' },
  { d: '2027-12-04', l: '4 Dec (balance date)' },
  { d: '2028-01-10', l: '10 Jan 2028' },
  { d: '2028-01-24', l: '24 Jan' },
  { d: '2028-02-01', l: '1 Feb' },
  { d: '2028-02-06', l: '6 Feb' },
  { d: '2028-02-12', l: '12 Feb: departure' },
];
export const DEPART = Date.parse('2028-02-12');
export const BOOKED = Date.parse('2027-06-20');

// Instalment months (JS month index): Jul to Nov 2027, finishing before Peak's balance date
export const M5: [number, number][] = [[2027, 6], [2027, 7], [2027, 8], [2027, 9], [2027, 10]];
export const PAYDAYS = ['1st', '15th', '28th', 'Last Friday'] as const;

export const LEVELS = ['Dreamer', 'Planner', 'Packer', 'Explorer', 'Jetsetter', 'Ready for takeoff'];
export const ITEMS: [string, string][] = [
  ['ticket', 'Boarding pass'], ['goggles', 'Goggles'], ['skis', 'Skis'], ['scarf', 'Scarf'], ['boots', 'Boots'], ['cream', 'Sun cream'],
];
export const MILESTONES: [number, string][] = [
  [25, 'Fairy lights on the chalet'], [50, 'A snowman by the door'], [75, 'A fire pit for marshmallows'], [100, 'Hot tub party and fireworks'],
];

export type Post = [category: string, title: string, body: string, when: string];
export const INITIAL_POSTS: Post[] = [
  ['Food & drink', 'Welcome food pack', 'Pre-order breakfast basics and a few bottles so the chalet is stocked when you arrive.', 'Today'],
  ['Activities', 'Lift passes and ski school', 'Add Paradiski lift passes or group lessons until 15 Jan. Ask us about group rates.', 'Yesterday'],
  ['Flights & travel', 'Your Eurotunnel crossing', 'Le Shuttle from Folkestone on Fri 11 Feb 2028, evening. Flying instead? We can add Geneva flights and transfers for anyone who prefers.', '2 days ago'],
  ['General', 'Your chalet is confirmed', 'Chalet Edelweiss is booked for 12–19 Feb 2028. Your booking reference is PR-48213.', '2 days ago'],
];

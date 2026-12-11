import { createContext, useContext, useState, type ReactNode } from 'react';
import { INITIAL_POSTS, type Post } from './data';

export type View = 'chalet' | 'sign' | 'odash' | 'tdash' | 'odrop' | 'tdrop' | 'board' | 'dash';
export type Payday = '1st' | '15th' | '28th' | 'Last Friday';
export interface Profile { first: string; email: string; type: string; name: string; n: number; payday: Payday }
export type DashTab = 'overview' | 'groups' | 'detail' | 'requests' | 'news' | 'settings';

export interface DemoState {
  view: View;
  // sign up
  role: null | 'org' | 'trav'; sx: number; acct: string; oPaid: boolean; copied: boolean;
  trip: { name: string; places: number; deadline: string };
  profiles: { h: Profile; c: Profile }; // h = Hannah (organiser), c = Chloe (traveller)
  // time and demo switches
  t: number; failed: boolean; complete: boolean;
  // member home
  faq: boolean; faqA: number | null;
  req: Record<string, 'ok' | 'no'>; // organiser decisions
  drop: { opt: 'A' | 'B' | 'C'; nominee: string; email: string; successor: string; sent: boolean; done: boolean };
  // Peak dashboard
  dash: DashTab; g: string; held: Record<string, boolean>; reminded: Record<string, boolean>;
  cancelled: Record<string, boolean>; cancelForm: string | null; cancelWho: string | null;
  approved: Record<string, boolean>; travellers: boolean; posts: Post[];
}

export const initialState: DemoState = {
  view: 'chalet', role: null, sx: 0, acct: 'you@example.com', oPaid: false, copied: false,
  trip: { name: 'Hannah’s ski week', places: 10, deadline: '27 Jun 2027' },
  profiles: {
    h: { first: 'Hannah', email: 'hannah@example.com', type: 'wing', name: 'Hannah’s Wing', n: 5, payday: '28th' },
    c: { first: 'Chloe', email: 'chloe@example.com', type: 'rolli', name: 'Chloe’s Rolli', n: 4, payday: '15th' },
  },
  t: 3, failed: false, complete: true, faq: false, faqA: null, req: {},
  drop: { opt: 'A', nominee: 'Sophie Lee', email: 'sophie@example.com', successor: 'Chloe', sent: false, done: false },
  dash: 'overview', g: 'h', held: {}, reminded: {}, cancelled: {}, cancelForm: null, cancelWho: null,
  approved: {}, travellers: true, posts: INITIAL_POSTS,
};

type Ctx = { S: DemoState; up: (fn: (draft: DemoState) => void) => void; go: (v: View) => void };
const DemoContext = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [S, setS] = useState<DemoState>(initialState);
  // Small "immer-like" helper: copy, mutate the copy, save.
  const up = (fn: (d: DemoState) => void) => setS(prev => { const d = structuredClone(prev); fn(d); return d; });
  const go = (v: View) => { up(d => { d.view = v; d.faq = false; }); window.scrollTo({ top: 0 }); };
  return <DemoContext.Provider value={{ S, up, go }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider');
  return ctx;
}

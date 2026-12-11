import './prototype.css';
import { mark } from './art';
import { DemoProvider, useDemo, type View } from './state';
import { Art } from './ui';
import ChaletPage from './pages/ChaletPage';
import SignUp from './pages/SignUp';
import MemberHome from './pages/MemberHome';
import CantGo from './pages/CantGo';
import GroupBoard from './pages/GroupBoard';
import PeakDashboard from './pages/PeakDashboard';

/* Takeoff × Peak Retreats: clickable concept prototype.
   The dark bar at the top is the demo navigator (not part of the product).
   Everything inside the browser frame is what guests and Peak staff would see. */

const STEPS: [View, string, string][] = [
  ['chalet', '1 Chalet page', 'Guest'], ['sign', '2 Sign up', 'New member'], ['odash', '3 Organiser home', 'Hannah'],
  ['tdash', '4 Traveller home', 'Chloe'], ['board', '5 Group board', 'Chloe'], ['dash', '6 Peak dashboard', 'Peak staff'],
];
const PARENT: Partial<Record<View, View>> = { odrop: 'odash', tdrop: 'tdash' };
const URLS: Record<View, string> = {
  chalet: 'ski/tignes/chalet-edelweiss', sign: 'groups/join', odash: 'groups/hannahs-ski-week/me', tdash: 'groups/hannahs-ski-week/me',
  odrop: 'groups/hannahs-ski-week/me/cant-go', tdrop: 'groups/hannahs-ski-week/me/cant-go', board: 'groups/hannahs-ski-week', dash: 'admin/group-bookings',
};

function Shell() {
  const { S, go } = useDemo();
  const cur = PARENT[S.view] || S.view;
  const who = cur === 'sign' && S.role ? (S.role === 'org' ? 'Hannah' : 'Chloe') : STEPS.find(s => s[0] === cur)![2];
  const screen = {
    chalet: <ChaletPage />, sign: <SignUp />, odash: <MemberHome role="org" />, tdash: <MemberHome role="trav" />,
    odrop: <CantGo role="org" />, tdrop: <CantGo role="trav" />, board: <GroupBoard />, dash: <PeakDashboard />,
  }[S.view];
  return (
    <div className="tk-root">
      <div className="concept">Concept prototype by Takeoff for discussion with Peak Retreats. Not a live site; nothing is charged. Sample data.</div>
      <nav className="nav">
        <div className="brand"><Art html={mark(22, true)} /> takeoff <span style={{ fontFamily: 'Inter', fontSize: 12, color: '#A9B6DE', fontWeight: 400 }}>demo</span></div>
        {STEPS.map(([v, label]) => <button key={v} className={cur === v ? 'on' : ''} onClick={() => go(v)}>{label}</button>)}
        <div className="who">Viewing as: <b style={{ color: '#fff' }}>{who}</b></div>
      </nav>
      <div className="frame">
        <div className="urlbar"><div className="dots"><span /><span /><span /></div><div className="url">peakretreats.co.uk/{URLS[S.view]}</div></div>
        {screen}
      </div>
    </div>
  );
}

export default function TakeoffPrototype() {
  return <DemoProvider><Shell /></DemoProvider>;
}

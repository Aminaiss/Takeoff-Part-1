import type { ReactNode } from 'react';
import { CHALET_IMG, PAYDAYS } from './data';
import { CHARS, charSVG, mark } from './art';
import { fmt, gbp, instDates, money } from './logic';
import { useDemo, type Payday } from './state';

/** Renders one of the SVG strings from art.ts. */
export const Art = ({ html, className, style }: { html: string; className?: string; style?: React.CSSProperties }) =>
  <span className={className} style={{ display: 'inline-flex', ...style }} dangerouslySetInnerHTML={{ __html: html }} />;

/** The seller's own website around our module: utility bar, header, footer. Placeholders for Peak's real brand. */
export function SellerSite({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <div className="util">
        <div className="seg"><span className="on">Winter</span><span>Summer</span></div>
        <span>023 9283 9310</span><span>WhatsApp</span><span style={{ color: '#A9B6C8' }}>Mon–Fri 09:00–19:00 · Sat 10:00–16:00</span>
        <span className="q">Request a quote</span>
      </div>
      <div className="s-head">
        <div className="s-logo">Peak Retreats<small>The French Alps ski specialist</small></div>
        <div className="s-menu"><span>Ski resorts</span><span>Ski accommodation</span><span>Ski offers</span><span>Travel &amp; essentials</span><span>Ski inspiration</span></div>
        <div className="s-right"><span>Contact us</span><span>🔒 Client area</span><span className="s-book">Book now</span></div>
      </div>
      {children}
      <div className="s-foot">
        <div className="badges"><span>ABTA</span><span>Proudly employee owned</span><span>Feefo ★★★★★</span></div>
        <span className="powered"><Art html={mark(14)} /> Group payments powered by <b>takeoff</b></span>
      </div>
    </div>
  );
}

export const Stepper = ({ names, at }: { names: string[]; at: number }) => (
  <div className="steps">{names.map((n, i) => <span key={n} className={i === at ? 'on' : i < at ? 'done' : ''}>{i < at ? '✓ ' : i + 1 + ' '}{n}</span>)}</div>
);

export const NavBtns = ({ back, next, label = 'Continue', disabled }: { back?: () => void; next: () => void; label?: string; disabled?: boolean }) => (
  <div className="row" style={{ justifyContent: 'space-between', marginTop: 20 }}>
    {back ? <button className="s-btn ghost" onClick={back}>Back</button> : <span />}
    <button className="s-btn" onClick={next} disabled={disabled} style={disabled ? { opacity: 0.5 } : undefined}>{label}</button>
  </div>
);

/** Number of payments + payday + live schedule. */
export function PayBlock({ who }: { who: 'h' | 'c' }) {
  const { S, up } = useDemo(); const p = S.profiles[who]; const m = money(S, p);
  return (<>
    <p className="flab">How many payments after your deposit?</p>
    <div className="opts">{[1, 2, 3, 4, 5].map(n => <button key={n} className={'o ' + (p.n === n ? 'on' : '')} onClick={() => up(d => { d.profiles[who].n = n; })}>{n}</button>)}</div>
    <p className="flab">When do you get paid?</p>
    <div className="opts">{PAYDAYS.map(pd => <button key={pd} className={'o ' + (p.payday === pd ? 'on' : '')} onClick={() => up(d => { d.profiles[who].payday = pd as Payday; })}>{pd}</button>)}</div>
    <table className="t" style={{ marginTop: 16 }}><tbody>
      <tr><td>Deposit share, when you join (25%)</td><td style={{ textAlign: 'right' }}><b>{gbp(m.dep)}</b></td></tr>
      {instDates(p).map(d => <tr key={d.toISOString()}><td>{fmt(d)} · your payday</td><td style={{ textAlign: 'right' }}>{gbp(m.inst)}</td></tr>)}
      <tr><td><b>All paid by 4 Dec 2027</b> (Peak’s balance date)</td><td style={{ textAlign: 'right' }}><b>{gbp(m.share)}</b></td></tr>
    </tbody></table>
    <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>Every payment goes straight to Peak Retreats. Takeoff never holds your money. You can change this later.</p>
  </>);
}

/** Choose and name your traveller. */
export function Picker({ who }: { who: 'h' | 'c' }) {
  const { S, up } = useDemo(); const p = S.profiles[who];
  return (<>
    <p className="muted" style={{ fontSize: 14, marginTop: 0 }}>Your traveller grows as you pay and as the trip gets closer. Only you see its progress.</p>
    <div className="picker">{Object.keys(CHARS).map(k => (
      <button key={k} className={'pick ' + (p.type === k ? 'on' : '')} onClick={() => up(d => { d.profiles[who].type = k; d.profiles[who].name = `${p.first}’s ${CHARS[k].n}`; })}>
        <Art html={charSVG(k, 72)} /><b>{CHARS[k].n}</b><span className="muted" style={{ fontSize: 11 }}>{CHARS[k].d}</span>
      </button>))}
    </div>
    <label className="f" style={{ marginTop: 16 }}>Name your traveller<input value={p.name} onChange={e => up(d => { d.profiles[who].name = e.target.value; })} /></label>
  </>);
}

export function TripCard() {
  const { S } = useDemo(); const share = 6000 / S.trip.places;
  return (
    <div className="s-card">
      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 14, alignItems: 'center' }}>
        <div style={{ height: 84, borderRadius: 6, overflow: 'hidden', background: '#dfe6f2' }}><img src={CHALET_IMG} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
        <div><b style={{ fontSize: 17 }}>{S.trip.name || 'Your trip'}</b><div className="muted" style={{ fontSize: 13 }}>Chalet Edelweiss, Tignes 1800<br />12–19 Feb 2028 · 7 nights</div></div>
      </div>
      <table className="t" style={{ marginTop: 12 }}><tbody>
        <tr><td>People</td><td style={{ textAlign: 'right' }}><b>{S.trip.places}</b></td></tr>
        <tr><td>Each share</td><td style={{ textAlign: 'right' }}><b>{gbp(share)}</b></td></tr>
        <tr><td>Friends confirm by</td><td style={{ textAlign: 'right' }}><b>{S.trip.deadline}</b></td></tr>
      </tbody></table>
    </div>
  );
}

export const PRIVATE_NOTE = 'You’re paying Peak Retreats directly. Takeoff never holds your money.';

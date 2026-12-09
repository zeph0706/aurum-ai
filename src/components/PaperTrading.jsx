import { useEffect, useRef, useState } from 'react';
import { SPREAD } from '../utils/simData';
import SimBadge from './SimBadge';

const KEY = 'aurum_paper_v1';
const START = 10000;
const OZ = 100; // 1 lot = 100 oz (simulation convention)

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
};
const num = (v) => (v === '' ? null : Number(v));
const pnlOf = (p, exit) => (p.side === 'BUY' ? exit - p.entry : p.entry - exit) * p.lots * OZ;
const m2 = (n) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PaperTrading({ price }) {
  const saved = useRef(load());
  const [balance, setBalance] = useState(saved.current?.balance ?? START);
  const [positions, setPositions] = useState(saved.current?.positions ?? []);
  const [history, setHistory] = useState(saved.current?.history ?? []);
  const [lots, setLots] = useState('0.10');
  const [sl, setSl] = useState('');
  const [tp, setTp] = useState('');
  const [msg, setMsg] = useState('');

  const bid = price - SPREAD / 2;
  const ask = price + SPREAD / 2;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ balance, positions, history })); } catch {}
  }, [balance, positions, history]);

  const closeMany = (items) => {
    if (!items.length) return;
    const ids = new Set(items.map((i) => i.id));
    const closed = items.map((i) => {
      const p = positions.find((x) => x.id === i.id);
      return { ...p, exit: i.exit, reason: i.reason, pnl: pnlOf(p, i.exit) };
    });
    setPositions((ps) => ps.filter((p) => !ids.has(p.id)));
    setHistory((h) => [...closed.reverse(), ...h].slice(0, 50));
    setBalance((b) => b + closed.reduce((a, c) => a + c.pnl, 0));
  };

  useEffect(() => {
    const hits = positions
      .map((p) => {
        if (p.side === 'BUY') {
          if (p.sl && bid <= p.sl) return { id: p.id, exit: p.sl, reason: 'SL' };
          if (p.tp && bid >= p.tp) return { id: p.id, exit: p.tp, reason: 'TP' };
        } else {
          if (p.sl && ask >= p.sl) return { id: p.id, exit: p.sl, reason: 'SL' };
          if (p.tp && ask <= p.tp) return { id: p.id, exit: p.tp, reason: 'TP' };
        }
        return null;
      })
      .filter(Boolean);
    closeMany(hits);
    // eslint-disable-next-line
  }, [price]);

  const open = (side) => {
    const l = Number(lots), s = num(sl), t = num(tp);
    const entry = side === 'BUY' ? ask : bid;
    if (!(l > 0)) return setMsg('Enter a lot size above 0.');
    if (side === 'BUY' && ((s && s >= entry) || (t && t <= entry))) return setMsg('BUY: SL must be below entry, TP above.');
    if (side === 'SELL' && ((s && s <= entry) || (t && t >= entry))) return setMsg('SELL: SL must be above entry, TP below.');
    setMsg('');
    setPositions((ps) => [...ps, { id: `${Date.now()}-${Math.random()}`, side, lots: l, entry: Number(entry.toFixed(2)), sl: s, tp: t }]);
  };

  const floating = (p) => pnlOf(p, p.side === 'BUY' ? bid : ask);
  const totalFloat = positions.reduce((a, p) => a + floating(p), 0);
  const reset = () => { setBalance(START); setPositions([]); setHistory([]); setMsg(''); };

  return (
    <section id="paper" className="panel">
      <div className="panel-head">
        <h2>Paper Trading</h2>
        <SimBadge text="VIRTUAL MONEY · SIMULATED PRICES" />
      </div>
      <div className="stats">
        <div><span>Balance</span><b>${m2(balance)}</b></div>
        <div><span>Equity</span><b>${m2(balance + totalFloat)}</b></div>
        <div><span>Floating P/L</span><b className={totalFloat >= 0 ? 'up' : 'down'}>{m2(totalFloat)}</b></div>
        <div><span>Bid / Ask</span><b>{bid.toFixed(2)} / {ask.toFixed(2)}</b></div>
      </div>
      <div className="order">
        <label>Lots<input type="number" step="0.01" min="0.01" value={lots} onChange={(e) => setLots(e.target.value)} /></label>
        <label>Stop loss<input type="number" step="0.01" placeholder="optional" value={sl} onChange={(e) => setSl(e.target.value)} /></label>
        <label>Take profit<input type="number" step="0.01" placeholder="optional" value={tp} onChange={(e) => setTp(e.target.value)} /></label>
      </div>
      <div className="order-btns">
        <button className="btn buy" onClick={() => open('BUY')}>BUY @ {ask.toFixed(2)}</button>
        <button className="btn sell" onClick={() => open('SELL')}>SELL @ {bid.toFixed(2)}</button>
      </div>
      {msg && <p className="down note">{msg}</p>}

      <h3 className="sub">Open positions</h3>
      <div className="scroll">
        <table className="tbl">
          <thead><tr><th>Side</th><th>Lots</th><th>Entry</th><th>SL</th><th>TP</th><th>P/L</th><th></th></tr></thead>
          <tbody>
            {positions.length === 0 && <tr><td colSpan="7" className="note">No open positions</td></tr>}
            {positions.map((p) => (
              <tr key={p.id}>
                <td className={p.side === 'BUY' ? 'up' : 'down'}>{p.side}</td>
                <td>{p.lots}</td><td>{p.entry.toFixed(2)}</td>
                <td>{p.sl ?? '—'}</td><td>{p.tp ?? '—'}</td>
                <td className={floating(p) >= 0 ? 'up' : 'down'}>{m2(floating(p))}</td>
                <td><button className="chip" onClick={() => closeMany([{ id: p.id, exit: p.side === 'BUY' ? bid : ask, reason: 'Manual' }])}>Close</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sub">History (last 10)</h3>
      <div className="scroll">
        <table className="tbl">
          <thead><tr><th>Side</th><th>Lots</th><th>Entry</th><th>Exit</th><th>By</th><th>P/L</th></tr></thead>
          <tbody>
            {history.length === 0 && <tr><td colSpan="6" className="note">No closed trades</td></tr>}
            {history.slice(0, 10).map((h) => (
              <tr key={h.id}>
                <td className={h.side === 'BUY' ? 'up' : 'down'}>{h.side}</td>
                <td>{h.lots}</td><td>{h.entry.toFixed(2)}</td><td>{h.exit.toFixed(2)}</td><td>{h.reason}</td>
                <td className={h.pnl >= 0 ? 'up' : 'down'}>{m2(h.pnl)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">1 lot = 100 oz. No margin, swap or slippage modelled. Saved in this browser only.</p>
      <button className="chip" onClick={reset}>Reset account</button>
    </section>
  );
}

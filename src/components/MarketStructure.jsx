import { useMemo } from 'react';
import SimBadge from './SimBadge';

function findSwings(c, k = 4) {
  const s = [];
  for (let i = k; i < c.length - k; i++) {
    let hi = true, lo = true;
    for (let j = 1; j <= k; j++) {
      if (c[i].high <= c[i - j].high || c[i].high <= c[i + j].high) hi = false;
      if (c[i].low >= c[i - j].low || c[i].low >= c[i + j].low) lo = false;
    }
    if (hi) s.push({ i, type: 'H', price: c[i].high });
    if (lo) s.push({ i, type: 'L', price: c[i].low });
  }
  return s;
}

const W = 600, H = 220, PAD = 18;

export default function MarketStructure({ candles, tfId }) {
  const d = useMemo(() => {
    const c = candles.slice(-120);
    const swings = findSwings(c);
    let pH = null, pL = null;
    swings.forEach((s) => {
      if (s.type === 'H') { s.label = pH == null ? 'H' : s.price > pH ? 'HH' : 'LH'; pH = s.price; }
      else { s.label = pL == null ? 'L' : s.price > pL ? 'HL' : 'LL'; pL = s.price; }
    });
    const hs = swings.filter((s) => s.type === 'H'), ls = swings.filter((s) => s.type === 'L');
    const lh = hs[hs.length - 1], ll = ls[ls.length - 1];
    let trend = 'Range / transition';
    if (hs.length > 1 && ls.length > 1) {
      const hh = hs[hs.length - 1].price > hs[hs.length - 2].price;
      const hl = ls[ls.length - 1].price > ls[ls.length - 2].price;
      if (hh && hl) trend = 'Uptrend (HH + HL)';
      else if (!hh && !hl) trend = 'Downtrend (LH + LL)';
    }
    const close = c[c.length - 1].close;
    const bos = lh && close > lh.price ? 'Bullish break of last swing high' : ll && close < ll.price ? 'Bearish break of last swing low' : 'No break of last swings';
    const all = c.flatMap((x) => [x.high, x.low]);
    const lo = Math.min(...all), hi = Math.max(...all);
    const x = (i) => PAD + (i / (c.length - 1)) * (W - 2 * PAD);
    const y = (p) => H - PAD - ((p - lo) / (hi - lo || 1)) * (H - 2 * PAD);
    return { c, swings, lh, ll, trend, bos, x, y };
  }, [candles]);

  const col = { HH: '#00e5ff', HL: '#00e5ff', LH: '#ff4d6d', LL: '#ff4d6d', H: '#f5c542', L: '#f5c542' };
  return (
    <section id="structure" className="panel">
      <div className="panel-head">
        <h2>Market Structure · {tfId}</h2>
        <SimBadge text="SIMULATED" />
      </div>
      <div className="kv"><span>Trend</span><b className="gold">{d.trend}</b></div>
      <div className="kv"><span>Break</span><b>{d.bos}</b></div>
      <svg className="structure" viewBox={`0 0 ${W} ${H}`}>
        <polyline fill="none" stroke="#5a5a48" strokeWidth="1.2" points={d.c.map((c, i) => `${d.x(i)},${d.y(c.close)}`).join(' ')} />
        {d.lh && <line x1={PAD} x2={W - PAD} y1={d.y(d.lh.price)} y2={d.y(d.lh.price)} stroke="#f5c542" strokeDasharray="4 4" strokeWidth="1" />}
        {d.ll && <line x1={PAD} x2={W - PAD} y1={d.y(d.ll.price)} y2={d.y(d.ll.price)} stroke="#f5c542" strokeDasharray="4 4" strokeWidth="1" />}
        {d.swings.map((s, n) => (
          <g key={n}>
            <circle cx={d.x(s.i)} cy={d.y(s.price)} r="3.5" fill={col[s.label]} />
            <text x={d.x(s.i)} y={d.y(s.price) + (s.type === 'H' ? -8 : 15)} fill={col[s.label]} fontSize="11" textAnchor="middle">{s.label}</text>
          </g>
        ))}
      </svg>
      <p className="note">Swings use a 4-candle fractal on the last 120 candles. Dashed lines mark the latest swing high and low.</p>
    </section>
  );
}

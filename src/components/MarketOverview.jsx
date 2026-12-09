import { useMemo } from 'react';
import { atr } from '../utils/indicators';
import { SPREAD } from '../utils/simData';
import SimBadge from './SimBadge';

export default function MarketOverview({ candles, tfId }) {
  const s = useMemo(() => {
    const price = candles[candles.length - 1].close;
    const chg = price - candles[0].open;
    const a = atr(candles, 14);
    return {
      price,
      chg,
      pct: (chg / candles[0].open) * 100,
      hi: Math.max(...candles.map((c) => c.high)),
      lo: Math.min(...candles.map((c) => c.low)),
      atr: a[a.length - 1],
    };
  }, [candles]);
  const up = s.chg >= 0;
  return (
    <section id="overview" className="panel">
      <div className="panel-head">
        <h2>XAUUSD Overview</h2>
        <SimBadge text="SIMULATED · NOT A LIVE QUOTE" />
      </div>
      <div className="price-row">
        <span className="price">{s.price.toFixed(2)}</span>
        <span className={up ? 'up' : 'down'}>
          {up ? '+' : ''}{s.chg.toFixed(2)} ({up ? '+' : ''}{s.pct.toFixed(2)}%)
        </span>
      </div>
      <div className="stats">
        <div><span>Bid</span><b>{(s.price - SPREAD / 2).toFixed(2)}</b></div>
        <div><span>Ask</span><b>{(s.price + SPREAD / 2).toFixed(2)}</b></div>
        <div><span>Range high</span><b>{s.hi.toFixed(2)}</b></div>
        <div><span>Range low</span><b>{s.lo.toFixed(2)}</b></div>
        <div><span>ATR(14) {tfId}</span><b>{s.atr?.toFixed(2) ?? '—'}</b></div>
        <div><span>Sim spread</span><b>{SPREAD.toFixed(2)}</b></div>
      </div>
      <p className="note">Change and range are measured over the {candles.length} simulated candles currently loaded.</p>
    </section>
  );
}

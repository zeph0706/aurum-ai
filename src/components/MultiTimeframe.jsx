import { useMemo } from 'react';
import { TIMEFRAMES, generateCandles } from '../utils/simData';
import { ema, rsi, macd, adx } from '../utils/indicators';
import SimBadge from './SimBadge';

const lv = (a) => a[a.length - 1];

export default function MultiTimeframe() {
  // Snapshot at page load. Each timeframe has its own independent simulated series.
  const rows = useMemo(
    () =>
      TIMEFRAMES.map((tf) => {
        const c = generateCandles(tf.id, 250);
        const cl = c.map((x) => x.close);
        const e20 = lv(ema(cl, 20)), e50 = lv(ema(cl, 50));
        const r = lv(rsi(cl)), h = lv(macd(cl).hist), a = lv(adx(c).adx);
        const score = (e20 > e50 ? 1 : -1) + (h > 0 ? 1 : -1) + (r > 55 ? 1 : r < 45 ? -1 : 0);
        const bias = score >= 2 ? 'Bullish' : score <= -2 ? 'Bearish' : 'Neutral';
        return { id: tf.id, bias, r, a };
      }),
    []
  );
  const bull = rows.filter((x) => x.bias === 'Bullish').length;
  const bear = rows.filter((x) => x.bias === 'Bearish').length;
  const cc = { Bullish: 'bull', Bearish: 'bear', Neutral: 'neu' };

  return (
    <section id="mtf" className="panel">
      <div className="panel-head">
        <h2>Multi-Timeframe</h2>
        <SimBadge text="SIMULATED SNAPSHOT" />
      </div>
      <div className="mtf">
        {rows.map((x) => (
          <div key={x.id} className="mtf-card">
            <div className="gold">{x.id}</div>
            <div className={`mtf-bias ${cc[x.bias]}`}>{x.bias}</div>
            <div className="kv"><span>RSI</span><b>{x.r?.toFixed(0)}</b></div>
            <div className="kv"><span>ADX</span><b>{x.a?.toFixed(0)}</b></div>
          </div>
        ))}
      </div>
      <p className="note">
        Alignment: {bull} bullish · {bear} bearish · {rows.length - bull - bear} neutral. Bias = EMA20/50 cross + MACD histogram + RSI.
        Series per timeframe are generated independently, so agreement between them is not meaningful.
      </p>
    </section>
  );
}

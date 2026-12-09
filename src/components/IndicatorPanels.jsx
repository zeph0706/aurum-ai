import { useMemo } from 'react';
import { sma, ema, rsi, macd, atr, adx, bollinger } from '../utils/indicators';
import Sparkline, { HistBars } from './Sparkline';
import SimBadge from './SimBadge';

const lv = (a) => a[a.length - 1];
const f = (n, d = 2) => (n == null || Number.isNaN(n) ? '—' : n.toFixed(d));
const cls = (a, b) => (a >= b ? 'up' : 'down');

function Card({ title, children }) {
  return (
    <div className="ind">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
const KV = ({ k, v, c }) => (
  <div className="kv"><span>{k}</span><b className={c}>{v}</b></div>
);

export default function IndicatorPanels({ candles, tfId }) {
  const m = useMemo(() => {
    const cl = candles.map((c) => c.close);
    return {
      cl,
      ema20: ema(cl, 20), ema50: ema(cl, 50),
      sma50: sma(cl, 50), sma200: sma(cl, 200),
      rsi: rsi(cl, 14), macd: macd(cl),
      atr: atr(candles, 14), adx: adx(candles, 14),
      bb: bollinger(cl, 20, 2),
    };
  }, [candles]);

  const px = lv(m.cl);
  const r = lv(m.rsi);
  const rZone = r > 70 ? 'Overbought' : r < 30 ? 'Oversold' : 'Neutral';
  const ad = lv(m.adx.adx);
  const adLabel = ad == null ? '—' : ad > 25 ? 'Trending' : ad > 20 ? 'Emerging' : 'Weak / ranging';
  const bu = lv(m.bb.upper), bl = lv(m.bb.lower), bm = lv(m.bb.mid);

  return (
    <section id="indicators" className="panel">
      <div className="panel-head">
        <h2>Indicators · {tfId}</h2>
        <SimBadge text="COMPUTED ON SIMULATED DATA" />
      </div>
      <div className="ind-grid">
        <Card title="EMA 20 / 50">
          <KV k="EMA 20" v={f(lv(m.ema20))} c={cls(px, lv(m.ema20))} />
          <KV k="EMA 50" v={f(lv(m.ema50))} c={cls(px, lv(m.ema50))} />
          <KV k="Cross" v={lv(m.ema20) >= lv(m.ema50) ? 'Bullish' : 'Bearish'} c={cls(lv(m.ema20), lv(m.ema50))} />
        </Card>
        <Card title="SMA 50 / 200">
          <KV k="SMA 50" v={f(lv(m.sma50))} c={cls(px, lv(m.sma50))} />
          <KV k="SMA 200" v={f(lv(m.sma200))} c={cls(px, lv(m.sma200))} />
          <KV k="Price vs SMA200" v={px >= lv(m.sma200) ? 'Above' : 'Below'} c={cls(px, lv(m.sma200))} />
        </Card>
        <Card title="RSI (14)">
          <div className="big">{f(r, 1)}</div>
          <KV k="Zone" v={rZone} c={r > 70 ? 'down' : r < 30 ? 'up' : 'gold'} />
          <Sparkline data={m.rsi.slice(-60)} min={0} max={100} guides={[30, 70]} color="#f5c542" />
        </Card>
        <Card title="MACD (12, 26, 9)">
          <KV k="MACD" v={f(lv(m.macd.macd))} />
          <KV k="Signal" v={f(lv(m.macd.signal))} />
          <KV k="Histogram" v={f(lv(m.macd.hist))} c={lv(m.macd.hist) >= 0 ? 'up' : 'down'} />
          <HistBars data={m.macd.hist.slice(-40)} />
        </Card>
        <Card title="ATR (14)">
          <div className="big">{f(lv(m.atr))}</div>
          <KV k="% of price" v={`${f((lv(m.atr) / px) * 100)}%`} />
          <Sparkline data={m.atr.slice(-60)} color="#00e5ff" />
        </Card>
        <Card title="ADX (14)">
          <div className="big">{f(ad, 1)}</div>
          <KV k="Strength" v={adLabel} c="gold" />
          <KV k="+DI" v={f(lv(m.adx.pdi), 1)} c="up" />
          <KV k="−DI" v={f(lv(m.adx.mdi), 1)} c="down" />
        </Card>
        <Card title="Bollinger (20, 2)">
          <KV k="Upper" v={f(bu)} />
          <KV k="Middle" v={f(bm)} />
          <KV k="Lower" v={f(bl)} />
          <KV k="%B" v={f((px - bl) / (bu - bl), 2)} c="gold" />
          <KV k="Bandwidth" v={`${f(((bu - bl) / bm) * 100)}%`} />
        </Card>
      </div>
    </section>
  );
}

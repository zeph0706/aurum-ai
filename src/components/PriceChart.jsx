import { useEffect, useMemo, useRef, useState } from 'react';
import * as LWC from 'lightweight-charts';
import { sma, ema, bollinger } from '../utils/indicators';
import TimeframeSelector from './TimeframeSelector';
import SimBadge from './SimBadge';

// Works with lightweight-charts v5 (addSeries) and v4 (addCandlestickSeries)
const addSeries = (chart, kind, opts) => {
  const def = kind === 'candle' ? LWC.CandlestickSeries : LWC.LineSeries;
  if (def && chart.addSeries) return chart.addSeries(def, opts);
  return kind === 'candle' ? chart.addCandlestickSeries(opts) : chart.addLineSeries(opts);
};

const toLine = (vals, c) => vals.map((v, i) => (v == null ? null : { time: c[i].time, value: v })).filter(Boolean);

const LINES = [
  { key: 'ema20', toggle: 'ema20', color: '#00e5ff' },
  { key: 'ema50', toggle: 'ema50', color: '#f5c542' },
  { key: 'sma100', toggle: 'sma100', color: '#b388ff' },
  { key: 'bbu', toggle: 'bb', color: '#7c7c6a' },
  { key: 'bbl', toggle: 'bb', color: '#7c7c6a' },
];
const TOGGLES = [['ema20', 'EMA 20'], ['ema50', 'EMA 50'], ['sma100', 'SMA 100'], ['bb', 'Bollinger']];

export default function PriceChart({ candles, tfId, onTf }) {
  const box = useRef(null);
  const chartRef = useRef(null);
  const series = useRef({});
  const prev = useRef({ tf: null, len: 0 });
  const [on, setOn] = useState({ ema20: true, ema50: true, sma100: false, bb: false });

  const lines = useMemo(() => {
    const cl = candles.map((c) => c.close);
    const bb = bollinger(cl, 20, 2);
    return { ema20: ema(cl, 20), ema50: ema(cl, 50), sma100: sma(cl, 100), bbu: bb.upper, bbl: bb.lower };
  }, [candles]);

  useEffect(() => {
    const chart = LWC.createChart(box.current, {
      autoSize: true,
      layout: { background: { type: 'solid', color: '#070707' }, textColor: '#9a9a8c' },
      grid: { vertLines: { color: '#14140e' }, horzLines: { color: '#14140e' } },
      crosshair: { mode: LWC.CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#2a2a1f' },
      timeScale: { borderColor: '#2a2a1f', timeVisible: true, secondsVisible: false },
    });
    const s = {
      candle: addSeries(chart, 'candle', {
        upColor: '#00e5ff', downColor: '#ff4d6d',
        borderUpColor: '#00e5ff', borderDownColor: '#ff4d6d',
        wickUpColor: '#00e5ff', wickDownColor: '#ff4d6d',
      }),
    };
    LINES.forEach((l) => {
      s[l.key] = addSeries(chart, 'line', { color: l.color, lineWidth: 1, priceLineVisible: false, lastValueVisible: false, visible: false });
    });
    chartRef.current = chart;
    series.current = s;
    prev.current = { tf: null, len: 0 };
    return () => { chart.remove(); chartRef.current = null; series.current = {}; };
  }, []);

  useEffect(() => {
    LINES.forEach((l) => series.current[l.key]?.applyOptions({ visible: !!on[l.toggle] }));
  }, [on]);

  useEffect(() => {
    const s = series.current;
    if (!s.candle || !candles.length) return;
    const full = prev.current.tf !== tfId || Math.abs(candles.length - prev.current.len) > 1 || prev.current.len === 0;
    if (full) {
      s.candle.setData(candles);
      LINES.forEach((l) => s[l.key].setData(toLine(lines[l.key], candles)));
      if (prev.current.tf !== tfId) {
        chartRef.current.timeScale().setVisibleLogicalRange({ from: candles.length - 100, to: candles.length + 5 });
      }
    } else {
      s.candle.update(candles[candles.length - 1]);
      LINES.forEach((l) => {
        const v = lines[l.key][candles.length - 1];
        if (v != null) s[l.key].update({ time: candles[candles.length - 1].time, value: v });
      });
    }
    prev.current = { tf: tfId, len: candles.length };
  }, [candles, lines, tfId]);

  return (
    <section id="chart" className="panel">
      <div className="panel-head">
        <h2>XAUUSD · {tfId}</h2>
        <SimBadge text="SIMULATED CANDLES" />
      </div>
      <TimeframeSelector value={tfId} onChange={onTf} />
      <div className="chip-row">
        {TOGGLES.map(([k, label]) => (
          <button key={k} className={`chip cyan ${on[k] ? 'on' : ''}`} onClick={() => setOn((o) => ({ ...o, [k]: !o[k] }))}>
            {label}
          </button>
        ))}
      </div>
      <div ref={box} className="chart-box" />
    </section>
  );
}

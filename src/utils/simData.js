// ALL DATA HERE IS SIMULATED (seeded random walk). It is NOT market data.
export const TIMEFRAMES = [
  { id: 'M1', sec: 60 },
  { id: 'M5', sec: 300 },
  { id: 'M15', sec: 900 },
  { id: 'M30', sec: 1800 },
  { id: 'H1', sec: 3600 },
  { id: 'H4', sec: 14400 },
  { id: 'D1', sec: 86400 },
];

export const SIM_BASE_PRICE = 2400; // arbitrary starting level, not a real quote
export const SPREAD = 0.3; // simulated spread

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r) {
  let u = 0, v = 0;
  while (!u) u = r();
  while (!v) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const tfOf = (id) => TIMEFRAMES.find((t) => t.id === id);
const tfVol = (id) => Math.sqrt(tfOf(id).sec / 60) * 0.35;
const r2 = (n) => Math.round(n * 100) / 100;

export function generateCandles(id, count = 300) {
  const tf = tfOf(id);
  const vol = tfVol(id);
  const rand = mulberry32([...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 17));
  const now = Math.floor(Date.now() / 1000);
  const end = now - (now % tf.sec);
  let price = SIM_BASE_PRICE, regime = 0;
  const out = [];
  for (let i = 0; i < count; i++) {
    if (rand() < 0.04) regime = (rand() - 0.5) * 2;
    const open = price;
    const close = open + regime * vol * 0.35 + gauss(rand) * vol;
    const high = Math.max(open, close) + Math.abs(gauss(rand)) * vol * 0.45;
    const low = Math.min(open, close) - Math.abs(gauss(rand)) * vol * 0.45;
    out.push({ time: end - (count - 1 - i) * tf.sec, open: r2(open), high: r2(high), low: r2(low), close: r2(close) });
    price = close;
  }
  return out;
}

export function stepCandles(prev, id, rand) {
  if (!prev.length) return prev;
  const tf = tfOf(id);
  const last = prev[prev.length - 1];
  const px = r2(last.close + gauss(rand) * tfVol(id) * 0.12);
  const now = Math.floor(Date.now() / 1000);
  if (now >= last.time + tf.sec) {
    return [...prev, { time: last.time + tf.sec, open: last.close, high: Math.max(last.close, px), low: Math.min(last.close, px), close: px }];
  }
  return [...prev.slice(0, -1), { ...last, close: px, high: Math.max(last.high, px), low: Math.min(last.low, px) }];
}

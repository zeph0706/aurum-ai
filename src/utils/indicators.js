const nulls = (n) => Array(n).fill(null);

export function sma(v, p) {
  const out = nulls(v.length);
  let sum = 0;
  for (let i = 0; i < v.length; i++) {
    sum += v[i];
    if (i >= p) sum -= v[i - p];
    if (i >= p - 1) out[i] = sum / p;
  }
  return out;
}

export function ema(v, p) {
  const out = nulls(v.length);
  const k = 2 / (p + 1);
  let prev = null;
  for (let i = 0; i < v.length; i++) {
    if (i < p - 1) continue;
    prev = prev === null ? v.slice(0, p).reduce((a, b) => a + b, 0) / p : v[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

export function rsi(v, p = 14) {
  const out = nulls(v.length);
  if (v.length <= p) return out;
  let g = 0, l = 0;
  for (let i = 1; i <= p; i++) {
    const d = v[i] - v[i - 1];
    if (d >= 0) g += d; else l -= d;
  }
  g /= p; l /= p;
  out[p] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  for (let i = p + 1; i < v.length; i++) {
    const d = v[i] - v[i - 1];
    g = (g * (p - 1) + Math.max(d, 0)) / p;
    l = (l * (p - 1) + Math.max(-d, 0)) / p;
    out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  }
  return out;
}

export function macd(v, fast = 12, slow = 26, sig = 9) {
  const ef = ema(v, fast), es = ema(v, slow);
  const line = v.map((_, i) => (ef[i] == null || es[i] == null ? null : ef[i] - es[i]));
  const start = line.findIndex((x) => x != null);
  const signal = nulls(v.length);
  if (start >= 0) {
    const s = ema(line.slice(start), sig);
    s.forEach((x, i) => (signal[i + start] = x));
  }
  const hist = line.map((x, i) => (x == null || signal[i] == null ? null : x - signal[i]));
  return { macd: line, signal, hist };
}

const trueRange = (c, i) =>
  i === 0
    ? c[i].high - c[i].low
    : Math.max(c[i].high - c[i].low, Math.abs(c[i].high - c[i - 1].close), Math.abs(c[i].low - c[i - 1].close));

export function atr(c, p = 14) {
  const out = nulls(c.length);
  if (c.length <= p) return out;
  const tr = c.map((_, i) => trueRange(c, i));
  let a = 0;
  for (let i = 1; i <= p; i++) a += tr[i];
  a /= p;
  out[p] = a;
  for (let i = p + 1; i < c.length; i++) {
    a = (a * (p - 1) + tr[i]) / p;
    out[i] = a;
  }
  return out;
}

export function adx(c, p = 14) {
  const n = c.length;
  const res = { adx: nulls(n), pdi: nulls(n), mdi: nulls(n) };
  if (n < 2 * p + 1) return res;
  const tr = [], pdm = [], mdm = [];
  for (let i = 1; i < n; i++) {
    const up = c[i].high - c[i - 1].high;
    const dn = c[i - 1].low - c[i].low;
    pdm.push(up > dn && up > 0 ? up : 0);
    mdm.push(dn > up && dn > 0 ? dn : 0);
    tr.push(trueRange(c, i));
  }
  const sum = (a, s, e) => a.slice(s, e).reduce((x, y) => x + y, 0);
  let sT = sum(tr, 0, p), sP = sum(pdm, 0, p), sM = sum(mdm, 0, p);
  const dx = [];
  const push = (j) => {
    const pd = (100 * sP) / sT, md = (100 * sM) / sT;
    res.pdi[j + 1] = pd;
    res.mdi[j + 1] = md;
    dx[j] = pd + md === 0 ? 0 : (100 * Math.abs(pd - md)) / (pd + md);
  };
  push(p - 1);
  for (let j = p; j < tr.length; j++) {
    sT = sT - sT / p + tr[j];
    sP = sP - sP / p + pdm[j];
    sM = sM - sM / p + mdm[j];
    push(j);
  }
  let a = sum(dx, p - 1, 2 * p - 1) / p;
  res.adx[2 * p - 1] = a;
  for (let j = 2 * p - 1; j < dx.length; j++) {
    a = (a * (p - 1) + dx[j]) / p;
    res.adx[j + 1] = a;
  }
  return res;
}

export function bollinger(v, p = 20, m = 2) {
  const mid = sma(v, p);
  const upper = nulls(v.length), lower = nulls(v.length);
  for (let i = p - 1; i < v.length; i++) {
    let s = 0;
    for (let j = i - p + 1; j <= i; j++) s += (v[j] - mid[i]) ** 2;
    const sd = Math.sqrt(s / p);
    upper[i] = mid[i] + m * sd;
    lower[i] = mid[i] - m * sd;
  }
  return { upper, mid, lower };
}

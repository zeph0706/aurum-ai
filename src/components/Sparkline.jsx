export default function Sparkline({ data, min, max, guides = [], color = '#00e5ff', h = 36 }) {
  const d = data.filter((v) => v != null);
  if (d.length < 2) return null;
  const lo = min ?? Math.min(...d);
  const hi = max ?? Math.max(...d);
  const span = hi - lo || 1;
  const y = (v) => h - ((v - lo) / span) * h;
  const pts = d.map((v, i) => `${(i / (d.length - 1)) * 100},${y(v)}`).join(' ');
  return (
    <svg className="spark" viewBox={`0 0 100 ${h}`} preserveAspectRatio="none">
      {guides.map((g) => (
        <line key={g} x1="0" x2="100" y1={y(g)} y2={y(g)} stroke="#4a4a35" strokeDasharray="2 2" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function HistBars({ data, h = 36 }) {
  const d = data.filter((v) => v != null);
  if (!d.length) return null;
  const m = Math.max(...d.map(Math.abs)) || 1;
  const w = 100 / d.length;
  return (
    <svg className="spark" viewBox={`0 0 100 ${h}`} preserveAspectRatio="none">
      <line x1="0" x2="100" y1={h / 2} y2={h / 2} stroke="#4a4a35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {d.map((v, i) => {
        const bh = (Math.abs(v) / m) * (h / 2);
        return <rect key={i} x={i * w} width={w * 0.8} y={v >= 0 ? h / 2 - bh : h / 2} height={bh} fill={v >= 0 ? '#00e5ff' : '#ff4d6d'} />;
      })}
    </svg>
  );
}

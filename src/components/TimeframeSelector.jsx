import { TIMEFRAMES } from '../utils/simData';

export default function TimeframeSelector({ value, onChange }) {
  return (
    <div className="chip-row">
      {TIMEFRAMES.map((t) => (
        <button key={t.id} className={`chip ${value === t.id ? 'on' : ''}`} onClick={() => onChange(t.id)}>
          {t.id}
        </button>
      ))}
    </div>
  );
}

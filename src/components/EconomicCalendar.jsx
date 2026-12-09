import { useRef, useState } from 'react';
import SimBadge from './SimBadge';

// PLACEHOLDER schedule: event names are generic examples, times are offsets from page load.
// These are not real release times and no forecast/previous values are shown.
const EVENTS = [
  { off: 25, cur: 'USD', name: 'Inflation Data (CPI)', impact: 'High' },
  { off: 90, cur: 'USD', name: 'Jobless Claims', impact: 'Medium' },
  { off: 180, cur: 'USD', name: 'Central Bank Speech', impact: 'High' },
  { off: 300, cur: 'EUR', name: 'Rate Decision', impact: 'High' },
  { off: 420, cur: 'USD', name: 'Services PMI', impact: 'Medium' },
  { off: 600, cur: 'GBP', name: 'Retail Sales', impact: 'Low' },
  { off: 1380, cur: 'USD', name: 'Non-Farm Payrolls', impact: 'High' },
];
const FILTERS = ['All', 'High', 'Medium', 'Low'];

const eta = (m) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`);

export default function EconomicCalendar() {
  const base = useRef(Date.now());
  const [flt, setFlt] = useState('All');
  const rows = EVENTS.filter((e) => flt === 'All' || e.impact === flt);
  return (
    <section id="calendar" className="panel">
      <div className="panel-head">
        <h2>Economic Calendar</h2>
        <SimBadge text="SAMPLE SCHEDULE · NOT REAL TIMES" />
      </div>
      <div className="chip-row">
        {FILTERS.map((x) => (
          <button key={x} className={`chip ${flt === x ? 'on' : ''}`} onClick={() => setFlt(x)}>{x}</button>
        ))}
      </div>
      <div className="scroll">
        <table className="tbl">
          <thead><tr><th>Time</th><th>In</th><th>Cur</th><th>Event</th><th>Impact</th><th>Fcst</th><th>Prev</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.name}>
                <td>{new Date(base.current + e.off * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td>{eta(e.off)}</td>
                <td>{e.cur}</td>
                <td>{e.name}</td>
                <td className={e.impact === 'High' ? 'down' : e.impact === 'Medium' ? 'gold' : ''}>{e.impact}</td>
                <td>—</td>
                <td>—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

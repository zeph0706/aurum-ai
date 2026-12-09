import { useState } from 'react';
import { LayoutDashboard, BarChart3, Activity, Layers, TrendingUp, CalendarDays, Wallet, X } from 'lucide-react';

const ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'chart', label: 'Chart', icon: BarChart3 },
  { id: 'indicators', label: 'Indicators', icon: Activity },
  { id: 'mtf', label: 'Multi-Timeframe', icon: Layers },
  { id: 'structure', label: 'Market Structure', icon: TrendingUp },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'paper', label: 'Paper Trading', icon: Wallet },
];

export default function Sidebar({ open, onClose }) {
  const [active, setActive] = useState('overview');
  const go = (id) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onClose();
  };
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand-row">
        <div className="brand">AURUM<span className="cyan"> AI</span></div>
        <button className="icon-btn close-btn" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
      </div>
      {ITEMS.map(({ id, label, icon: Icon }) => (
        <button key={id} className={`nav-item ${active === id ? 'active' : ''}`} onClick={() => go(id)}>
          <Icon size={18} /> {label}
        </button>
      ))}
      <div className="side-foot">XAUUSD · Simulated build<br />Backend not connected</div>
    </aside>
  );
}

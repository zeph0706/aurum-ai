import { useEffect, useState } from 'react';
import { Menu, WifiOff } from 'lucide-react';
import SimBadge from './SimBadge';

export default function TopBar({ onMenu }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <strong className="gold">XAUUSD</strong>
      <SimBadge text="SIMULATED DATA" />
      <span className="spacer" />
      <span className="feed"><WifiOff size={14} /> Live feed: not connected</span>
      <span className="clock">{now.toISOString().slice(11, 19)} UTC</span>
    </header>
  );
}

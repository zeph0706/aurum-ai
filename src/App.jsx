import { useState } from 'react';
import useSimMarket from './hooks/useSimMarket';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import MarketOverview from './components/MarketOverview';
import PriceChart from './components/PriceChart';
import IndicatorPanels from './components/IndicatorPanels';
import MultiTimeframe from './components/MultiTimeframe';
import MarketStructure from './components/MarketStructure';
import EconomicCalendar from './components/EconomicCalendar';
import PaperTrading from './components/PaperTrading';

export default function App() {
  const [tfId, setTfId] = useState('M15');
  const [menu, setMenu] = useState(false);
  const candles = useSimMarket(tfId);
  const price = candles[candles.length - 1].close;

  return (
    <div className="app">
      <Sidebar open={menu} onClose={() => setMenu(false)} />
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <div className="main">
        <TopBar onMenu={() => setMenu(true)} />
        <main className="content">
          <MarketOverview candles={candles} tfId={tfId} />
          <PriceChart candles={candles} tfId={tfId} onTf={setTfId} />
          <IndicatorPanels candles={candles} tfId={tfId} />
          <div className="row two">
            <MultiTimeframe />
            <MarketStructure candles={candles} tfId={tfId} />
          </div>
          <div className="row two">
            <EconomicCalendar />
            <PaperTrading price={price} />
          </div>
          <footer className="note foot">AURUM AI · All prices, indicators and events are simulated · Not financial advice</footer>
        </main>
      </div>
    </div>
  );
}

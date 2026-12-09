import { useEffect, useState } from 'react';
import { generateCandles, stepCandles, mulberry32 } from '../utils/simData';

export default function useSimMarket(tfId) {
  const [candles, setCandles] = useState(() => generateCandles(tfId));

  useEffect(() => {
    setCandles(generateCandles(tfId));
    const rand = mulberry32(Date.now() & 0xffff);
    const id = setInterval(() => setCandles((prev) => stepCandles(prev, tfId, rand)), 1000);
    return () => clearInterval(id);
  }, [tfId]);

  return candles;
}

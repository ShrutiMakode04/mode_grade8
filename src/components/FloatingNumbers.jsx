import { useEffect, useState } from 'react';

const SYMBOLS = ['📊', '🔢', '📈', '📉', '🗂️', '📋', '🎯', '⭐', '🔍', '📏', '2', '5', '7', '3', '4', '8', '1', '9', '6'];

export default function FloatingNumbers() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        symbol: SYMBOLS[i % SYMBOLS.length],
        x: Math.random() * 100,
        delay: Math.random() * 20,
        duration: 15 + Math.random() * 15,
        size: 2 + Math.random() * 2,
      }))
    );
  }, []);

  return (
    <div className="floating-numbers">
      {items.map(item => (
        <div
          key={item.id}
          className="floating-number"
          style={{
            left: `${item.x}%`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
            fontSize: `${item.size}rem`,
          }}
        >
          {item.symbol}
        </div>
      ))}
    </div>
  );
}

import React, { useMemo } from 'react';

interface FloatingHeartsProps {
  count?: number;
}

export const FloatingHearts: React.FC<FloatingHeartsProps> = ({ count = 18 }) => {
  const hearts = useMemo(() => {
    const emojis = ['💗', '💖', '💕', '✨', '🌸', '🤍', '🧁'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      emoji: emojis[i % emojis.length],
      left: `${(i * (100 / count) + Math.random() * 5).toFixed(1)}%`,
      size: `${14 + (i % 4) * 6}px`,
      duration: `${14 + (i % 7) * 3}s`,
      delay: `${(i * 1.2) % 10}s`,
      opacity: 0.25 + (i % 3) * 0.15
    }));
  }, [count]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {hearts.map(h => (
        <div
          key={h.id}
          className="absolute animate-float-up"
          style={{
            left: h.left,
            bottom: '-40px',
            fontSize: h.size,
            animationDuration: h.duration,
            animationDelay: h.delay,
            opacity: h.opacity
          }}
        >
          {h.emoji}
        </div>
      ))}
    </div>
  );
};

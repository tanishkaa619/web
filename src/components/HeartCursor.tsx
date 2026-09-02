import React, { useEffect, useState, useRef } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  rotation: number;
  scale: number;
}

export const HeartCursor: React.FC<{ enabled?: boolean }> = ({ enabled = true }) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const nextId = useRef(0);
  const lastPos = useRef({ x: 0, y: 0, time: 0 });

  useEffect(() => {
    if (!enabled) return;

    const emojis = ['💗', '✨', '💖', '💕', '🌸', '💫'];

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const dist = Math.hypot(e.clientX - lastPos.current.x, e.clientY - lastPos.current.y);

      // Only spawn every ~60ms or if moved at least 25px
      if (now - lastPos.current.time > 65 || dist > 30) {
        lastPos.current = { x: e.clientX, y: e.clientY, time: now };
        const id = nextId.current++;
        const emoji = emojis[id % emojis.length];
        const newParticle: Particle = {
          id,
          x: e.clientX,
          y: e.clientY,
          emoji,
          rotation: (Math.random() - 0.5) * 40,
          scale: 0.8 + Math.random() * 0.4
        };

        setParticles(prev => [...prev.slice(-15), newParticle]);

        setTimeout(() => {
          setParticles(prev => prev.filter(p => p.id !== id));
        }, 900);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden select-none">
      {particles.map(p => (
        <span
          key={p.id}
          className="absolute text-sm transition-all duration-700 ease-out"
          style={{
            left: p.x,
            top: p.y,
            transform: `translate(-50%, -50%) rotate(${p.rotation}deg) scale(${p.scale})`,
            opacity: 0.85,
            animation: 'sparkle 0.9s forwards'
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
};

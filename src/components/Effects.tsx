import { useEffect, useRef, useState } from 'react';

const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A pond ripple where you click or tap. Purely decorative and never blocks input. */
export function Ripples() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (calm()) return;
    const onDown = (e: PointerEvent) => {
      const ring = document.createElement('span');
      ring.className = 'ripple';
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      ring.addEventListener('animationend', () => ring.remove());
      host.current?.appendChild(ring);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, []);

  return <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden" />;
}

/** The page fills like a glass as you scroll through the lessons. */
export function PourFill() {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setLevel(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  if (calm()) return null;
  return <div aria-hidden className="pour" style={{ height: `${level * 100}vh` }} />;
}

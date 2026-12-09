import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function Tilt3DCard({ children, className = '', maxTilt = 7 }: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [isTouch, setIsTouch] = useState(false);
  const [styleState, setStyleState] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouch(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotion || isTouch || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const ry = (px - 0.5) * maxTilt * 2;
      const rx = (0.5 - py) * maxTilt * 2;
      setStyleState({
        rx,
        ry,
        gx: px * 100,
        gy: py * 100,
        active: true,
      });
    },
    [reducedMotion, isTouch, maxTilt],
  );

  const handleLeave = useCallback(() => {
    setStyleState((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform:
          reducedMotion || isTouch
            ? undefined
            : `perspective(1100px) rotateX(${styleState.rx.toFixed(2)}deg) rotateY(${styleState.ry.toFixed(2)}deg) translateZ(${styleState.active ? 6 : 0}px)`,
        transition: styleState.active
          ? 'transform 110ms ease-out'
          : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
        transformStyle: 'preserve-3d',
      }}
      className={`relative ${className}`}
    >
      {/* Subtle luxury gold & silver cursor specular sheen */}
      {!reducedMotion && !isTouch && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: styleState.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${styleState.gx}% ${styleState.gy}%, rgba(212, 175, 55, 0.14), rgba(226, 232, 240, 0.05) 42%, transparent 72%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

import { MouseEvent, ReactNode, useState } from 'react';

interface TiltFrameProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}

export function TiltFrame({
  children,
  maxTilt = 4.5,
  className = '',
}: TiltFrameProps) {
  const [rotation, setRotation] = useState({ x: 0, y: 0, active: false });

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    const rotateY = Math.max(-maxTilt, Math.min(maxTilt, px * maxTilt * 2));
    const rotateX = Math.max(-maxTilt, Math.min(maxTilt, -py * maxTilt * 2));

    setRotation({ x: rotateX, y: rotateY, active: true });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ perspective: '1100px' }}
    >
      <div
        style={{
          transform: rotation.active
            ? `rotateX(${rotation.x.toFixed(2)}deg) rotateY(${rotation.y.toFixed(2)}deg)`
            : 'rotateX(0deg) rotateY(0deg)',
          transition: rotation.active
            ? 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </div>
    </div>
  );
}

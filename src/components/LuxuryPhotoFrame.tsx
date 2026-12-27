import { useRef, type ReactNode, type PointerEvent } from 'react';

interface LuxuryPhotoFrameProps {
  children: ReactNode;
  className?: string;
  enableTilt?: boolean;
  goldenBorder?: boolean;
}

/**
 * GPU-composited luxury botanical frame.
 * Never modifies, recolors, or filters the underlying photograph pixels.
 * 3D perspective tilt runs only on desktop fine-pointer hover devices for 0-lag mobile rendering.
 */
export default function LuxuryPhotoFrame({
  children,
  className = '',
  enableTilt = true,
  goldenBorder = false,
}: LuxuryPhotoFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || e.pointerType !== 'mouse') return;
    const el = frameRef.current;
    if (!el) return;
    if (rafRef.current !== null) return;

    const clientX = e.clientX;
    const clientY = e.clientY;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      const px = (clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const py = (clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      const rotX = (-py * 6).toFixed(2);
      const rotY = (px * 6).toFixed(2);
      el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (frameRef.current) {
      frameRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`luxury-frame relative ${goldenBorder ? 'luxury-frame-gold' : ''} ${className}`}
    >
      {children}
      <div aria-hidden="true" className="luxury-sheen pointer-events-none" />
    </div>
  );
}

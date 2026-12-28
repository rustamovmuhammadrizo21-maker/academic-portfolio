import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Sichqoncha ortidan kartani 3D egish */
  tilt?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-9',
};

/**
 * Shisha karta: sichqoncha turgan joyda zumrad nur porlaydi,
 * tilt=true bo'lsa karta yengil 3D egiladi.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  tilt = false,
  padding = 'md',
  className = '',
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 180, damping: 18 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 180, damping: 18 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    px.set(x);
    py.set(y);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const useTilt = tilt && !reduce;

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={useTilt ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      className={`spotlight-card ${useTilt ? 'tilt-card ' : ''}glass-card glass-card-interactive relative rounded-2xl ${paddingMap[padding]} ${className}`}
      {...(rest as React.ComponentProps<typeof motion.div>)}
    >
      <span className="spotlight-glow" aria-hidden="true" />
      <div className="relative z-[1] h-full">{children}</div>
    </motion.div>
  );
};

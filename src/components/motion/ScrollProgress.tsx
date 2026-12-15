import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/** Sahifa yuqorisida o'qish jarayonini ko'rsatuvchi zumrad chiziq. */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left"
      style={{
        scaleX,
        background:
          'linear-gradient(90deg, transparent, var(--accent-secondary) 20%, var(--accent-primary) 80%, #a7f3d0)',
        boxShadow: '0 0 12px var(--accent-glow)',
      }}
    />
  );
};

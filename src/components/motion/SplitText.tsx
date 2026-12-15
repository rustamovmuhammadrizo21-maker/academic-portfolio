import React from 'react';
import { motion } from 'framer-motion';

interface SplitTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  /** true bo'lsa, sahifa ochilganda darhol (scroll kutmasdan) animatsiya boshlanadi */
  immediate?: boolean;
}

/** Matnni so'zlarga bo'lib, har birini pastdan ko'tarib chiqaradi. */
export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className,
  wordClassName = '',
  delay = 0,
  stagger = 0.08,
  immediate = false,
}) => {
  const words = text.split(/\s+/).filter(Boolean);
  const trigger = immediate
    ? { animate: 'show' as const }
    : { whileInView: 'show' as const, viewport: { once: true, margin: '0px 0px -10% 0px' } };

  return (
    <motion.span
      className={className}
      initial="hidden"
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      aria-label={text}
    >
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden="true">
          <motion.span
            className={`inline-block ${wordClassName}`}
            variants={{
              hidden: { y: '110%', opacity: 0, rotate: 4 },
              show: {
                y: '0%',
                opacity: 1,
                rotate: 0,
                transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  );
};

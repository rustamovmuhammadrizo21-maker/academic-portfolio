import React from 'react';
import { motion } from 'framer-motion';
import { Badge } from './Badge';
import { SplitText } from '../motion/SplitText';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  align?: 'left' | 'center';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  icon,
  align = 'left',
}) => {
  const center = align === 'center';
  return (
    <header
      className={`mb-10 flex max-w-2xl flex-col gap-3 sm:mb-14 ${
        center ? 'mx-auto items-center text-center' : 'items-start text-left'
      }`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <Badge variant="emerald" icon={icon}>
          {eyebrow}
        </Badge>
      </motion.div>

      <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl lg:text-4xl">
        <SplitText text={title} stagger={0.05} delay={0.1} />
      </h2>

      <motion.span
        aria-hidden="true"
        className={`emerald-hairline block w-40 ${center ? 'origin-center' : 'origin-left'}`}
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />

      {subtitle && (
        <motion.p
          className="text-sm leading-relaxed text-text-secondary sm:text-base"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          {subtitle}
        </motion.p>
      )}
    </header>
  );
};

import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  /** Eski chaqiruvlar bilan moslik uchun qabul qilinadi, lekin ko'rsatilmaydi */
  eyebrow?: string;
  icon?: React.ReactNode;
}

/** Oddiy bo'lim sarlavhasi: faqat sarlavha va (bo'lsa) bitta qisqa izoh. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, align = 'left' }) => {
  const center = align === 'center';
  return (
    <motion.header
      className={`mb-8 max-w-2xl sm:mb-10 ${center ? 'mx-auto text-center' : 'text-left'}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{subtitle}</p>}
    </motion.header>
  );
};

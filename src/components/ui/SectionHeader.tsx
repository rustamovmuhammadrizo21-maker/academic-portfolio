import React from 'react';
import { BuildText, Drop } from '../motion/Build';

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
    <header className={`mb-8 max-w-2xl sm:mb-10 ${center ? 'mx-auto text-center' : 'text-left'}`}>
      <h2 aria-label={title} className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        <BuildText text={title} queued />
      </h2>
      {subtitle && (
        <Drop>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{subtitle}</p>
        </Drop>
      )}
    </header>
  );
};

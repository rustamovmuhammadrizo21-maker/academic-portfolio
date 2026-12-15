import React from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Reveal } from '../components/motion/Reveal';
import { getInterestIcon } from '../components/social/icons';

/** Qiziqishlar: kartasiz, ikki ustunli ixcham ro'yxat. */
export const Interests: React.FC = () => {
  const { t, l } = useLanguage();
  const { interests } = usePortfolio().data;
  if (interests.length === 0) return null;

  return (
    <Section id="interests">
      <SectionHeader title={t.interests.title} subtitle={t.interests.subtitle} />
      <Reveal>
        <ul className="grid gap-x-12 border-t border-border-subtle md:grid-cols-2">
          {interests.map((item) => {
            const Icon = getInterestIcon(item.iconName);
            const topics = (item.focusTopics ?? []).map((x) => l(x)).filter(Boolean);
            return (
              <li key={item.id} className="flex gap-4 border-b border-border-subtle py-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-text-primary">{l(item.title)}</h3>
                  {l(item.summary) && (
                    <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-text-secondary">{l(item.summary)}</p>
                  )}
                  {topics.length > 0 && (
                    <p className="mt-2 text-[13px] text-text-secondary/80">{topics.join(' · ')}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </Section>
  );
};

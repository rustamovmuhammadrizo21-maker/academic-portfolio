import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { scaleInItem, Stagger } from '../components/motion/Reveal';
import { getInterestIcon } from '../components/social/icons';

export const Interests: React.FC = () => {
  const { t, l } = useLanguage();
  const { interests } = usePortfolio().data;
  if (interests.length === 0) return null;

  return (
    <Section id="interests">
      <SectionHeader
        eyebrow={t.interests.eyebrow}
        title={t.interests.title}
        subtitle={t.interests.subtitle}
        icon={<Lightbulb className="h-3.5 w-3.5" />}
      />
      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
        {interests.map((item) => {
          const Icon = getInterestIcon(item.iconName);
          return (
            <motion.div key={item.id} variants={scaleInItem}>
              <SpotlightCard className="group h-full">
                <motion.div
                  className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary transition-shadow duration-300 group-hover:shadow-emerald"
                  whileHover={{ y: -4, rotate: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                >
                  <Icon className="h-5 w-5 transition-transform duration-500 group-hover:scale-110" />
                </motion.div>
                <h3 className="mb-2 text-lg font-semibold text-text-primary">{l(item.title)}</h3>
                <p className="mb-4 text-sm leading-relaxed text-text-secondary">{l(item.summary)}</p>
                {item.focusTopics?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.focusTopics.map((topic, i) => (
                      <motion.span
                        key={i}
                        className="rounded-md border border-border-subtle bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-text-secondary transition-colors group-hover:border-[var(--border-highlight)] group-hover:text-accent-primary"
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.06 }}
                      >
                        {l(topic)}
                      </motion.span>
                    ))}
                  </div>
                )}
              </SpotlightCard>
            </motion.div>
          );
        })}
      </Stagger>
    </Section>
  );
};

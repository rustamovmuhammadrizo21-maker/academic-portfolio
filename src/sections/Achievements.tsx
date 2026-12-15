import React from 'react';
import { motion } from 'framer-motion';
import { Medal, Trophy, Building2 } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { Badge } from '../components/ui/Badge';
import { fadeUpItem, Stagger } from '../components/motion/Reveal';

export const Achievements: React.FC = () => {
  const { t, l } = useLanguage();
  const { achievements } = usePortfolio().data;
  if (achievements.length === 0) return null;

  return (
    <Section id="achievements">
      <SectionHeader
        eyebrow={t.achievements.eyebrow}
        title={t.achievements.title}
        subtitle={t.achievements.subtitle}
        icon={<Trophy className="h-3.5 w-3.5" />}
      />
      <Stagger className="grid gap-5 md:grid-cols-2" stagger={0.1}>
        {achievements.map((a) => (
          <motion.div key={a.id} variants={fadeUpItem}>
            <SpotlightCard className="group h-full">
              <div className="flex gap-5">
                <motion.div
                  className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary"
                  initial={{ rotate: -20, scale: 0.6, opacity: 0 }}
                  whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.2 }}
                  whileHover={{ rotate: [0, -12, 12, -6, 0], transition: { duration: 0.6 } }}
                >
                  <Trophy className="h-6 w-6" />
                  <span className="absolute -inset-1 rounded-2xl bg-[var(--accent-glow)] opacity-0 blur-md transition-opacity group-hover:opacity-100" />
                </motion.div>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="emerald">{t.achievementCategories[a.category] ?? a.category}</Badge>
                    {a.date && <span className="font-mono text-xs text-text-secondary">{a.date}</span>}
                  </div>
                  <h3 className="text-lg font-semibold leading-snug text-text-primary">{l(a.title)}</h3>
                  {l(a.issuerOrEvent) && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-text-secondary">
                      <Building2 className="h-3.5 w-3.5" /> {l(a.issuerOrEvent)}
                    </p>
                  )}
                  {l(a.distinction) && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-sm font-semibold text-accent-primary">
                      <Medal className="h-4 w-4" /> {l(a.distinction)}
                    </p>
                  )}
                  {l(a.description) && (
                    <p className="mt-3 text-sm leading-relaxed text-text-secondary">{l(a.description)}</p>
                  )}
                </div>
              </div>
              {a.imageUrl && (
                <img
                  src={a.imageUrl}
                  alt={l(a.title)}
                  loading="lazy"
                  className="mt-5 w-full rounded-xl border border-border-subtle object-cover"
                />
              )}
            </SpotlightCard>
          </motion.div>
        ))}
      </Stagger>
    </Section>
  );
};

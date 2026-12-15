import React from 'react';
import { motion } from 'framer-motion';
import { BookOpenText, Compass, Rocket, UserRound, Sparkles } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section, Paragraphs } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { fadeUpItem, Stagger } from '../components/motion/Reveal';

export const About: React.FC = () => {
  const { t, l } = useLanguage();
  const { profile } = usePortfolio().data;

  const blocks = [
    { key: 'bio', title: t.about.biography, text: l(profile.fullBiography), icon: UserRound },
    { key: 'journey', title: t.about.journey, text: l(profile.academicJourney), icon: BookOpenText },
    { key: 'philosophy', title: t.about.philosophy, text: l(profile.personalPhilosophy), icon: Compass },
    { key: 'ambitions', title: t.about.ambitions, text: l(profile.futureAmbitions), icon: Rocket },
  ].filter((b) => b.text);

  if (blocks.length === 0) return null;

  return (
    <Section id="about">
      <SectionHeader
        eyebrow={t.about.eyebrow}
        title={t.about.title}
        subtitle={t.about.subtitle}
        icon={<Sparkles className="h-3.5 w-3.5" />}
      />
      <Stagger className="grid gap-5 md:grid-cols-2" stagger={0.12}>
        {blocks.map(({ key, title, text, icon: Icon }, i) => (
          <motion.div key={key} variants={fadeUpItem}>
            <SpotlightCard className="h-full">
              <div className="mb-5 flex items-center gap-3">
                <motion.span
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary"
                  whileHover={{ rotate: 12, scale: 1.08 }}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </motion.span>
                <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
                <span className="ml-auto font-mono text-xs text-text-secondary/60">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <div className="space-y-4 text-[15px] leading-relaxed text-text-secondary">
                <Paragraphs text={text} />
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </Stagger>
    </Section>
  );
};

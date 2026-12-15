import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookMarked, Code2, Languages, Layers, Wrench, Zap } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { fadeUpItem, Stagger } from '../components/motion/Reveal';
import type { SkillCategory, SkillItem } from '../types/portfolio';

const ORDER: SkillCategory[] = [
  'Programming Languages',
  'Frameworks & Tools',
  'Technical Competencies',
  'Academic Skills',
  'Language Proficiency',
];

const ICONS: Record<SkillCategory, typeof Code2> = {
  'Programming Languages': Code2,
  'Frameworks & Tools': Wrench,
  'Technical Competencies': Layers,
  'Academic Skills': BookMarked,
  'Language Proficiency': Languages,
};

/** Daraja nomidan foizni taxminlaydi (admin "level" kiritmagan bo'lsa). */
export function estimateLevel(skill: SkillItem): number {
  if (typeof skill.level === 'number' && skill.level > 0) return Math.min(100, skill.level);
  const text = `${skill.proficiencyLabel?.uz ?? ''} ${skill.proficiencyLabel?.en ?? ''}`.toLowerCase();
  if (/ona tili|native|c2/.test(text)) return 100;
  if (/expert|mukammal|c1/.test(text)) return 92;
  if (/yuqori|advanced/.test(text)) return 85;
  if (/upper|yaxshi|b2/.test(text)) return 72;
  if (/o'rta|o‘rta|intermediate|b1/.test(text)) return 58;
  if (/boshlang|beginner|a1|a2/.test(text)) return 35;
  return 65;
}

export const Skills: React.FC = () => {
  const { t, l } = useLanguage();
  const { skills } = usePortfolio().data;

  const groups = useMemo(
    () =>
      ORDER.map((cat) => ({ cat, items: skills.filter((s) => s.category === cat) })).filter(
        (g) => g.items.length > 0
      ),
    [skills]
  );

  if (groups.length === 0) return null;

  return (
    <Section id="skills">
      <SectionHeader
        eyebrow={t.skills.eyebrow}
        title={t.skills.title}
        subtitle={t.skills.subtitle}
        icon={<Zap className="h-3.5 w-3.5" />}
      />
      <Stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
        {groups.map(({ cat, items }) => {
          const Icon = ICONS[cat];
          return (
            <motion.div key={cat} variants={fadeUpItem}>
              <SpotlightCard className="h-full">
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-base font-semibold text-text-primary">{t.skillCategories[cat]}</h3>
                </div>
                <ul className="space-y-4">
                  {items.map((skill, i) => {
                    const level = estimateLevel(skill);
                    return (
                      <li key={skill.id}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3">
                          <span className="text-sm font-medium text-text-primary">{l(skill.name)}</span>
                          <span className="shrink-0 font-mono text-[11px] text-accent-primary">
                            {l(skill.proficiencyLabel)}
                          </span>
                        </div>
                        <motion.div
                          className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-elevated)]"
                          initial="hidden"
                          whileInView="show"
                          viewport={{ once: true }}
                        >
                          <motion.div
                            className="skill-bar-fill h-full rounded-full"
                            style={{ width: `${level}%` }}
                            variants={{
                              hidden: { scaleX: 0 },
                              show: {
                                scaleX: 1,
                                transition: { duration: 1.3, delay: 0.25 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
                              },
                            }}
                          />
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </Stagger>
    </Section>
  );
};

import React, { useMemo } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Drop } from '../components/motion/Build';
import type { SkillCategory } from '../types/portfolio';

const ORDER: SkillCategory[] = [
  'Programming Languages',
  'Frameworks & Tools',
  'Technical Competencies',
  'Academic Skills',
  'Language Proficiency',
];

/**
 * Ko'nikmalar oddiy ro'yxat ko'rinishida: nomi va darajasi so'z bilan.
 * Foiz chiziqlari ataylab yo'q — ular o'lchanmagan raqamlarni ko'rsatardi.
 */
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
      <SectionHeader title={t.skills.title} subtitle={t.skills.subtitle} />
      <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(({ cat, items }) => (
          <div key={cat}>
            <Drop>
              <h3 className="mb-3 text-sm font-semibold text-text-primary">{t.skillCategories[cat]}</h3>
            </Drop>
            <ul className="divide-y divide-border-subtle border-y border-border-subtle">
              {items.map((skill) => (
                <Drop as="li" key={skill.id} innerClassName="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="text-[15px] text-text-primary">{l(skill.name)}</span>
                  <span className="shrink-0 text-right text-sm text-accent-primary">
                    {l(skill.proficiencyLabel)}
                  </span>
                </Drop>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
};

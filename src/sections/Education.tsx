import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Award, CalendarDays, GraduationCap, MapPin, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { Reveal } from '../components/motion/Reveal';
import { Badge } from '../components/ui/Badge';

export const Education: React.FC = () => {
  const { t, l } = useLanguage();
  const { education } = usePortfolio().data;
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 55%'] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  if (education.length === 0) return null;

  return (
    <Section id="education">
      <SectionHeader
        eyebrow={t.education.eyebrow}
        title={t.education.title}
        subtitle={t.education.subtitle}
        icon={<GraduationCap className="h-3.5 w-3.5" />}
      />

      <ol ref={listRef} className="relative ml-3 space-y-8 sm:ml-5">
        <span className="absolute left-0 top-2 h-[calc(100%-1rem)] w-px bg-border-subtle" aria-hidden="true" />
        <motion.span
          className="absolute left-0 top-2 h-[calc(100%-1rem)] w-px origin-top bg-accent-primary"
          style={{ scaleY: lineScale, boxShadow: '0 0 10px var(--accent-glow)' }}
          aria-hidden="true"
        />

        {education.map((item, idx) => (
          <li key={item.id} className="relative pl-8 sm:pl-12">
            <motion.span
              className={`absolute -left-[7px] top-7 h-[15px] w-[15px] rounded-full border-2 border-accent-primary bg-[var(--bg-primary)] ${
                item.isCurrent ? 'pulse-dot' : ''
              }`}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
            />
            <Reveal x={-30} y={0} delay={idx * 0.05}>
              <SpotlightCard>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-text-primary">{l(item.institution)}</h3>
                    <p className="mt-1 text-sm text-accent-primary">
                      {l(item.degreeOrProgram)}
                      {l(item.fieldOfStudy) && <span className="text-text-secondary"> — {l(item.fieldOfStudy)}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <Badge variant="emerald" icon={<CalendarDays className="h-3.5 w-3.5" />}>
                      {item.startDate} — {item.isCurrent ? t.education.present : item.endDate}
                    </Badge>
                    {l(item.location) && (
                      <Badge variant="outline" icon={<MapPin className="h-3.5 w-3.5" />}>
                        {l(item.location)}
                      </Badge>
                    )}
                  </div>
                </div>

                {item.gradeOrGpa && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-[var(--surface-elevated)] px-3 py-1.5 text-sm">
                    <Award className="h-4 w-4 text-accent-primary" />
                    <span className="text-text-secondary">{t.education.grade}:</span>
                    <span className="font-mono font-semibold text-text-primary">{item.gradeOrGpa}</span>
                  </p>
                )}

                {l(item.description) && (
                  <p className="mt-4 text-[15px] leading-relaxed text-text-secondary">{l(item.description)}</p>
                )}

                {item.milestones?.filter((m) => l(m)).length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                      {t.education.milestones}
                    </p>
                    <ul className="space-y-1.5">
                      {item.milestones
                        .filter((m) => l(m))
                        .map((m, i) => (
                          <motion.li
                            key={i}
                            className="flex items-start gap-2 text-sm text-text-primary"
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 + i * 0.08 }}
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" />
                            {l(m)}
                          </motion.li>
                        ))}
                    </ul>
                  </div>
                )}
              </SpotlightCard>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
};

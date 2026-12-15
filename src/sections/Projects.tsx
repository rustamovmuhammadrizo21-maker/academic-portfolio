import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Code2, ExternalLink, Github } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section, Paragraphs } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';

function hostOf(url?: string) {
  if (!url) return '';
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

const CATEGORIES: ProjectCategory[] = [
  'Computer Science',
  'Machine Learning',
  'Cybersecurity',
  'Software Engineering',
  'Research',
];

export const Projects: React.FC = () => {
  const { t, l } = useLanguage();
  const { projects } = usePortfolio().data;
  const [filter, setFilter] = useState<ProjectCategory | 'all'>('all');
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const usedCategories = useMemo(
    () => CATEGORIES.filter((c) => projects.some((p) => p.category === c)),
    [projects]
  );
  const visible = useMemo(
    () =>
      [...projects]
        .filter((p) => filter === 'all' || p.category === filter)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order),
    [projects, filter]
  );

  if (projects.length === 0) return null;

  return (
    <Section id="projects">
      <SectionHeader
        title={t.projects.title}
        subtitle={t.projects.subtitle}
      />

      {usedCategories.length > 1 && (
        <motion.div
          className="mb-8 flex flex-wrap gap-2"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {(['all', ...usedCategories] as const).map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-transparent text-[var(--accent-contrast-text)]'
                    : 'border-border-subtle text-text-secondary hover:border-border-highlight hover:text-text-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-filter"
                    className="absolute inset-0 rounded-xl bg-accent-primary"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">
                  {cat === 'all' ? t.projects.all : t.projectCategories[cat]}
                </span>
              </button>
            );
          })}
        </motion.div>
      )}

      <motion.div layout className={`grid gap-5 sm:grid-cols-2 ${visible.length >= 3 ? 'lg:grid-cols-3' : 'lg:max-w-4xl'}`}>
        <AnimatePresence mode="popLayout">
          {visible.map((project, i) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <SpotlightCard padding="none" className="group flex h-full flex-col">
                {/* Brauzer oynasi ko'rinishidagi sayt surati — bosilsa jonli sayt ochiladi */}
                <div className="overflow-hidden rounded-t-2xl border-b border-border-subtle bg-[var(--surface-elevated)]">
                  <div className="flex items-center gap-2 border-b border-border-subtle px-3 py-2">
                    <span className="flex gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-text-secondary/30" />
                      <span className="h-2 w-2 rounded-full bg-text-secondary/30" />
                      <span className="h-2 w-2 rounded-full bg-text-secondary/30" />
                    </span>
                    <span className="min-w-0 flex-1 truncate rounded-md bg-[var(--surface-card)] px-2 py-0.5 text-center text-xs text-text-secondary">
                      {hostOf(project.liveDemoUrl || project.githubUrl) || l(project.title)}
                    </span>
                  </div>
                  {project.thumbnailUrl ? (
                    <a
                      href={project.liveDemoUrl || project.githubUrl || undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="block aspect-[16/10] overflow-hidden"
                      aria-label={`${l(project.title)} — ${t.projects.demo}`}
                      tabIndex={project.liveDemoUrl || project.githubUrl ? 0 : -1}
                    >
                      <img
                        src={project.thumbnailUrl}
                        alt={l(project.title)}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </a>
                  ) : (
                    <div className="flex aspect-[16/10] items-center justify-center">
                      <Code2 className="h-7 w-7 text-text-secondary/50" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="mb-2 text-lg font-semibold text-text-primary transition-colors group-hover:text-accent-primary">
                    {l(project.title)}
                  </h3>
                  <p className="line-clamp-3 mb-4 text-sm leading-relaxed text-text-secondary">
                    {l(project.summary)}
                  </p>
                  {project.technologies?.length > 0 && (
                    <div className="mb-5 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-border-subtle bg-[var(--surface-elevated)] px-2 py-0.5 text-xs text-text-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-border-highlight hover:text-accent-primary"
                      >
                        <Github className="h-3.5 w-3.5" /> {t.projects.code}
                      </a>
                    )}
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-medium text-accent-primary transition-colors hover:bg-accent-primary hover:text-[var(--accent-contrast-text)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> {t.projects.demo}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelected(project)}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-text-secondary transition-colors hover:text-accent-primary"
                    >
                      {t.projects.details}
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <p className="mt-6 text-center text-sm text-text-secondary">{t.projects.empty}</p>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? l(selected.title) : ''}
        closeLabel={t.nav.close}
      >
        {selected && (
          <div className="space-y-5">
            {selected.thumbnailUrl && (
              <img src={selected.thumbnailUrl} alt="" className="w-full rounded-xl border border-border-subtle" />
            )}
            <div className="space-y-3 text-[15px] leading-relaxed text-text-secondary">
              <Paragraphs text={l(selected.description) || l(selected.summary)} />
            </div>
            {selected.technologies?.length > 0 && (
              <div>
                <p className="mb-2 text-[13px] font-medium text-text-secondary">
                  {t.projects.technologies}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.technologies.map((tech) => (
                    <Badge key={tech} variant="emerald">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {selected.githubUrl && (
                <a href={selected.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-4 py-2 text-sm font-medium text-text-primary hover:border-border-highlight hover:text-accent-primary">
                  <Github className="h-4 w-4" /> {t.projects.code}
                </a>
              )}
              {selected.liveDemoUrl && (
                <a href={selected.liveDemoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-accent-primary px-4 py-2 text-sm font-medium text-[var(--accent-contrast-text)] hover:bg-accent-secondary">
                  <ExternalLink className="h-4 w-4" /> {t.projects.demo}
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </Section>
  );
};

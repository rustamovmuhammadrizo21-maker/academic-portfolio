import React, { useMemo, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Drop } from '../components/motion/Build';
import { Modal } from '../components/ui/Modal';
import type { AchievementItem } from '../types/portfolio';

/** Yutuqlar: yil bo'yicha guruhlangan ixcham ro'yxat (kartasiz). */
export const Achievements: React.FC = () => {
  const { t, l } = useLanguage();
  const { achievements } = usePortfolio().data;
  const [photo, setPhoto] = useState<AchievementItem | null>(null);

  const groups = useMemo(() => {
    const byYear = new Map<string, AchievementItem[]>();
    for (const a of achievements) {
      const year = (a.date || '').match(/\d{4}/)?.[0] ?? '';
      byYear.set(year, [...(byYear.get(year) ?? []), a]);
    }
    return [...byYear.entries()].sort((x, y) => y[0].localeCompare(x[0]));
  }, [achievements]);

  if (achievements.length === 0) return null;

  return (
    <Section id="achievements">
      <SectionHeader title={t.achievements.title} subtitle={t.achievements.subtitle} />
      <div className="border-t border-border-subtle">
        {groups.map(([year, items]) => (
          <div key={year || 'none'} className="grid gap-x-10 border-b border-border-subtle py-6 sm:grid-cols-[5rem_1fr]">
            <Drop>
              <p className="mb-3 text-2xl font-bold tabular-nums text-text-primary sm:mb-0 sm:pt-0.5 sm:text-xl">{year}</p>
            </Drop>
            <ul className="space-y-5">
              {items.map((a) => {
                const meta = [l(a.issuerOrEvent), l(a.description)].filter(Boolean);
                return (
                  <Drop as="li" key={a.id} innerClassName="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold leading-snug text-text-primary sm:text-[17px]">
                        {l(a.title)}
                        {l(a.distinction) && (
                          <span className="ml-2 inline-block whitespace-nowrap text-sm font-semibold text-accent-primary">
                            — {l(a.distinction)}
                          </span>
                        )}
                      </h3>
                      {meta.length > 0 && (
                        <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-text-secondary">{meta.join(' · ')}</p>
                      )}
                    </div>
                    {a.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setPhoto(a)}
                        className="shrink-0 overflow-hidden rounded-lg border border-border-subtle transition-colors hover:border-border-highlight"
                        aria-label={l(a.title)}
                      >
                        <img src={a.imageUrl} alt="" loading="lazy" className="h-14 w-20 object-cover" />
                      </button>
                    )}
                  </Drop>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <Modal isOpen={Boolean(photo)} onClose={() => setPhoto(null)} title={photo ? l(photo.title) : ''} closeLabel={t.nav.close}>
        {photo?.imageUrl && (
          <img src={photo.imageUrl} alt={l(photo.title)} className="max-h-[70vh] w-full rounded-xl object-contain" />
        )}
      </Modal>
    </Section>
  );
};

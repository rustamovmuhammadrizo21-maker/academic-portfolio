import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Drop } from '../components/motion/Build';

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const AboutBlock: React.FC<{ title: string; text: string; readMore: string; readLess: string }> = ({
  title,
  text,
  readMore,
  readLess,
}) => {
  const [open, setOpen] = useState(false);
  const [first, ...rest] = splitParagraphs(text);
  return (
    <Drop className="border-t border-border-subtle" innerClassName="grid gap-2 py-7 sm:grid-cols-[13rem_1fr] sm:gap-10">
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
      <div className="max-w-[65ch] text-[15px] leading-relaxed text-text-secondary">
        <p>{first}</p>
        <AnimatePresence initial={false}>
          {open && rest.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              {rest.map((p, i) => (
                <p key={i} className="mt-4">
                  {p}
                </p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {rest.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent-primary hover:underline"
          >
            {open ? readLess : readMore}
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
    </Drop>
  );
};

export const About: React.FC = () => {
  const { t, l } = useLanguage();
  const { profile } = usePortfolio().data;

  const blocks = [
    { key: 'bio', title: t.about.biography, text: l(profile.fullBiography) },
    { key: 'journey', title: t.about.journey, text: l(profile.academicJourney) },
    { key: 'philosophy', title: t.about.philosophy, text: l(profile.personalPhilosophy) },
    { key: 'ambitions', title: t.about.ambitions, text: l(profile.futureAmbitions) },
  ].filter((b) => b.text);

  if (blocks.length === 0) return null;

  return (
    <Section id="about">
      <SectionHeader title={t.about.title} subtitle={t.about.subtitle} />
      <div className="border-b border-border-subtle">
        {blocks.map((b) => (
          <AboutBlock
            key={b.key}
            title={b.title}
            text={b.text}
            readMore={t.about.readMore}
            readLess={t.about.readLess}
          />
        ))}
      </div>
    </Section>
  );
};

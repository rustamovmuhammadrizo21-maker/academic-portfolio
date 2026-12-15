import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';

export const Gallery: React.FC = () => {
  const { t, l } = useLanguage();
  const { gallery } = usePortfolio().data;
  const [index, setIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (dir: number) => {
      setDirection(dir);
      setIndex((i) => (i === null ? i : (i + dir + gallery.length) % gallery.length));
    },
    [gallery.length]
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, close, step]);

  if (gallery.length === 0) return null;
  const current = index !== null ? gallery[index] : null;

  return (
    <Section id="gallery">
      <SectionHeader
        eyebrow={t.gallery.eyebrow}
        title={t.gallery.title}
        subtitle={t.gallery.subtitle}
        icon={<Camera className="h-3.5 w-3.5" />}
      />

      <div className="columns-2 gap-4 md:columns-3 [&>*]:mb-4">
        {gallery.map((photo, i) => (
          <motion.button
            key={photo.id}
            type="button"
            onClick={() => {
              setDirection(0);
              setIndex(i);
            }}
            className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-border-subtle bg-[var(--surface-elevated)]"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '0px 0px -6% 0px' }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
          >
            <img
              src={photo.imageUrl}
              alt={l(photo.caption) || t.gallery.eyebrow}
              loading="lazy"
              className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {(l(photo.caption) || photo.date) && (
              <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 pt-10 text-left opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                {l(photo.caption) && <span className="block text-sm font-medium text-white">{l(photo.caption)}</span>}
                {photo.date && <span className="font-mono text-[11px] text-emerald-300">{photo.date}</span>}
              </span>
            )}
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={close}
              aria-label={t.nav.close}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white/80 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white hover:border-emerald-400"
                  aria-label="Oldingi"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white hover:border-emerald-400"
                  aria-label="Keyingi"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.figure
                key={current.id}
                custom={direction}
                className="flex max-h-full max-w-5xl flex-col items-center"
                initial={{ opacity: 0, x: direction * 80, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -80, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={current.imageUrl}
                  alt={l(current.caption)}
                  className="max-h-[80vh] w-auto rounded-xl object-contain"
                />
                {(l(current.caption) || current.date) && (
                  <figcaption className="mt-3 text-center text-sm text-white/85">
                    {l(current.caption)}
                    {current.date && <span className="ml-2 font-mono text-xs text-emerald-300">{current.date}</span>}
                  </figcaption>
                )}
              </motion.figure>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
};

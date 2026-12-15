import React, { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage';
import { usePortfolio } from '../../hooks/usePortfolio';
import { SOCIAL_ICONS, normalizeSocialUrl } from '../social/icons';

export const Footer: React.FC = () => {
  const { t, l } = useLanguage();
  const { data } = usePortfolio();
  const [showTop, setShowTop] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => {
    const next = y > 900;
    setShowTop((prev) => (prev === next ? prev : next));
  });

  return (
    <>
      <footer className="relative z-10 border-t border-border-subtle py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 text-center sm:px-6 lg:px-8">
          <div className="flex gap-2">
            {data.socialLinks.map((link) => {
              const Icon = SOCIAL_ICONS[link.platform] ?? SOCIAL_ICONS.Other;
              return (
                <motion.a
                  key={link.id}
                  href={normalizeSocialUrl(link.platform, link.url)}
                  target={link.platform === 'Email' ? undefined : '_blank'}
                  rel="noreferrer"
                  aria-label={link.platform}
                  whileHover={{ y: -3 }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-text-secondary transition-colors hover:border-border-highlight hover:text-accent-primary"
                >
                  <Icon className="h-4 w-4" />
                </motion.a>
              );
            })}
          </div>
          <p className="text-sm text-text-secondary">
            © {new Date().getFullYear()} {l(data.profile.fullName)}. {t.footer.rights}
          </p>
          <p className="font-mono text-[11px] text-text-secondary/70">{t.footer.built}</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-text-secondary/50 transition-colors hover:text-accent-primary"
          >
            <Lock className="h-3 w-3" /> Admin
          </Link>
        </div>
      </footer>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-highlight)] bg-[var(--surface-glass-strong)] text-accent-primary shadow-emerald"
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 20 }}
            whileHover={{ y: -3 }}
            aria-label={t.footer.backToTop}
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

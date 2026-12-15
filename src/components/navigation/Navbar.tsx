import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { GraduationCap, Menu, Moon, Sun, X } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useTheme } from '../../hooks/useTheme';
import { useActiveSection } from '../../hooks/useActiveSection';
import type { Translation } from '../../i18n/translations';

export interface NavItem {
  id: string;
  labelKey: keyof Translation['nav'];
}

interface NavbarProps {
  items: NavItem[];
  name: string;
}

export const Navbar: React.FC<NavbarProps> = ({ items, name }) => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const active = useActiveSection(['home', ...items.map((i) => i.id)]);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  const scrolledRef = useRef(false);
  const hiddenRef = useRef(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const nextScrolled = y > 24;
    if (nextScrolled !== scrolledRef.current) {
      scrolledRef.current = nextScrolled;
      setScrolled(nextScrolled);
    }
    let nextHidden = hiddenRef.current;
    if (y > 400 && y > prev + 4 && !open) nextHidden = true;
    else if (y < prev - 4 || y <= 400) nextHidden = false;
    if (nextHidden !== hiddenRef.current) {
      hiddenRef.current = nextHidden;
      setHidden(nextHidden);
    }
  });

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? -90 : 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={`mx-auto mt-3 flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-3 py-2.5 transition-all duration-300 sm:px-4 ${
            scrolled
              ? 'mx-3 border border-border-subtle bg-[var(--surface-glass-strong)] shadow-glass sm:mx-4 lg:mx-auto'
              : 'border border-transparent'
          }`}
        >
          <a href="#home" onClick={go('home')} className="group flex items-center gap-2.5">
            <motion.span
              whileHover={{ rotate: -8, scale: 1.06 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary"
            >
              <GraduationCap className="h-[18px] w-[18px]" />
            </motion.span>
            <span className="flex flex-col leading-tight">
              <span className="max-w-[9.5rem] truncate font-sans text-sm font-semibold text-text-primary sm:max-w-none">{name}</span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-accent-primary sm:block">
                Academic Portfolio
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Asosiy">
            {items.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={go(item.id)}
                  className={`relative whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive ? 'text-accent-primary' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-lg border border-[var(--border-highlight)] bg-[var(--accent-soft)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{t.nav[item.labelKey]}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <div className="relative flex rounded-xl border border-border-subtle bg-[var(--surface-elevated)] p-0.5">
              {(['uz', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`relative z-[1] rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold uppercase transition-colors ${
                    language === lang ? 'text-[var(--accent-contrast-text)]' : 'text-text-secondary hover:text-text-primary'
                  }`}
                  aria-pressed={language === lang}
                >
                  {language === lang && (
                    <motion.span
                      layoutId="lang-pill"
                      className="absolute inset-0 -z-[1] rounded-lg bg-accent-primary"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    />
                  )}
                  {lang}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.toggleTheme}
              className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-[var(--surface-elevated)] text-accent-primary transition-colors hover:border-border-highlight"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ y: 18, rotate: -90, opacity: 0 }}
                  animate={{ y: 0, rotate: 0, opacity: 1 }}
                  exit={{ y: -18, rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t.nav.menu}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-[var(--surface-elevated)] text-text-primary xl:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.nav
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
              className="absolute right-0 top-0 flex h-full w-[78%] max-w-xs flex-col border-l border-border-subtle bg-[var(--surface-glass-strong)] p-5 backdrop-blur-xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent-primary">
                  {t.nav.menu}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.nav.close}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <motion.ul
                className="flex flex-col gap-1"
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } } }}
              >
                {items.map((item, i) => (
                  <motion.li
                    key={item.id}
                    variants={{ hidden: { x: 30, opacity: 0 }, show: { x: 0, opacity: 1 } }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={go(item.id)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active === item.id
                          ? 'bg-[var(--accent-soft)] text-accent-primary'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-accent-primary/70">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {t.nav[item.labelKey]}
                    </a>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

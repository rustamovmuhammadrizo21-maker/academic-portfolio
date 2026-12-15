import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, Brain, Code2, GraduationCap, Mail, MapPin, Telescope } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Badge } from '../components/ui/Badge';
import { EmeraldButton } from '../components/ui/EmeraldButton';
import { SplitText } from '../components/motion/SplitText';
import { Magnetic } from '../components/motion/Magnetic';
import { CountUp } from '../components/motion/CountUp';
import { ParticlesBackground } from '../components/motion/ParticlesBackground';

const EASE = [0.22, 1, 0.36, 1] as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export const Hero: React.FC = () => {
  const { t, l } = useLanguage();
  const { data } = usePortfolio();
  const { profile } = data;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const avatarY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 60]);

  const name = l(profile.fullName) || 'Muhammadrizo Rustamov';
  const stats = [
    { label: t.hero.stats.projects, value: data.projects.length },
    { label: t.hero.stats.achievements, value: data.achievements.length },
    { label: t.hero.stats.certificates, value: data.certificates.length },
    { label: t.hero.stats.skills, value: data.skills.length },
  ].filter((s) => s.value > 0);

  return (
    <section
      id="home"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 sm:pt-32"
    >
      <ParticlesBackground />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 100%, var(--accent-glow), transparent 70%)' }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:px-8">
        <motion.div style={{ y: contentY, opacity: contentOpacity }}>
          <motion.div
            className="mb-6 flex flex-wrap items-center gap-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
          >
            <Badge variant="emerald" icon={<GraduationCap className="h-3.5 w-3.5" />}>
              {t.hero.eyebrow.toUpperCase()}
            </Badge>
            {l(profile.location) && (
              <Badge variant="outline" icon={<MapPin className="h-3.5 w-3.5" />}>
                {l(profile.location)}
              </Badge>
            )}
          </motion.div>

          <h1 className="mb-5 text-[2.6rem] font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            <SplitText text={name} immediate delay={0.25} stagger={0.12} wordClassName="text-shimmer" />
          </h1>

          <motion.p
            className="mb-6 font-sans text-lg font-semibold text-accent-primary sm:text-xl"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.65, ease: EASE }}
          >
            {l(profile.headline)}
          </motion.p>

          <motion.p
            className="mb-9 max-w-xl text-[15px] leading-relaxed text-text-secondary sm:text-base"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: EASE }}
          >
            {l(profile.shortBio)}
          </motion.p>

          <motion.div
            className="flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.95, ease: EASE }}
          >
            <Magnetic>
              <EmeraldButton
                size="lg"
                className="shine-sweep"
                icon={<ArrowRight className="h-4 w-4" />}
                iconPosition="right"
                onClick={() => scrollTo('projects')}
              >
                {t.hero.viewProjects}
              </EmeraldButton>
            </Magnetic>
            <Magnetic>
              <EmeraldButton
                size="lg"
                variant="secondary"
                icon={<Mail className="h-4 w-4" />}
                onClick={() => scrollTo('contact')}
              >
                {t.hero.contact}
              </EmeraldButton>
            </Magnetic>
          </motion.div>

          {stats.length > 0 && (
            <motion.dl
              className="mt-11 grid max-w-lg grid-cols-[repeat(auto-fit,minmax(88px,1fr))] gap-3"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 1.1 } } }}
            >
              {stats.map((s) => (
                <motion.div
                  key={s.label}
                  variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
                  className="rounded-xl border border-border-subtle bg-[var(--surface-card)] px-3 py-2.5"
                >
                  <dd className="font-sans text-2xl font-bold text-text-primary">
                    <CountUp value={s.value} />
                    
                  </dd>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-text-secondary">
                    {s.label}
                  </dt>
                </motion.div>
              ))}
            </motion.dl>
          )}
        </motion.div>

        {/* Avatar + highlights */}
        <motion.div
          style={{ y: avatarY }}
          className="relative mx-auto flex w-full max-w-sm flex-col items-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
        >
          <div className="float-y relative mb-8 aspect-square w-60 sm:w-72">
            {/* orbit rings */}
            <div className="orbit absolute -inset-8 rounded-full border border-dashed border-[var(--border-highlight)] opacity-50">
              <span className="absolute -top-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-[var(--border-highlight)] bg-[var(--surface-glass-strong)] text-accent-primary shadow-emerald">
                <Code2 className="h-4 w-4" />
              </span>
            </div>
            <div className="orbit-reverse absolute -inset-16 hidden rounded-full border border-border-subtle opacity-40 sm:block">
              <span className="absolute left-0 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-highlight)] bg-[var(--surface-glass-strong)] text-accent-primary">
                <Brain className="h-4 w-4" />
              </span>
              <span className="absolute bottom-6 right-6 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-highlight)] bg-[var(--surface-glass-strong)] text-accent-primary">
                <Telescope className="h-4 w-4" />
              </span>
            </div>

            <div className="avatar-ring absolute -inset-[3px] rounded-full" aria-hidden="true" />
            <div className="absolute inset-0 overflow-hidden rounded-full border border-border-subtle bg-[var(--surface-elevated)] shadow-glass">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${name} — ${t.hero.avatarAlt}`}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--accent-soft)] to-transparent">
                  <span className="font-sans text-7xl font-bold text-accent-primary">{initials(name)}</span>
                </div>
              )}
            </div>
            <span className="pulse-dot absolute bottom-5 right-5 h-4 w-4 rounded-full border-2 border-[var(--bg-primary)] bg-accent-primary" />
          </div>

          {profile.featuredHighlights?.length > 0 && (
            <motion.div
              className="glass-card w-full rounded-2xl p-5"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.9 } } }}
            >
              {profile.featuredHighlights.map((h, i) => (
                <motion.div
                  key={h.id}
                  variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
                  className={`py-2.5 ${i > 0 ? 'border-t border-border-subtle' : ''}`}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-primary">
                    {l(h.label)}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-text-primary">{l(h.value)}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollTo('about')}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-text-secondary transition-colors hover:text-accent-primary md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        aria-label={t.hero.scroll}
      >
        <span className="flex h-9 w-6 justify-center rounded-full border border-border-subtle pt-1.5">
          <span className="scroll-indicator h-2 w-1 rounded-full bg-accent-primary" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em]">{t.hero.scroll}</span>
      </motion.button>
    </section>
  );
};

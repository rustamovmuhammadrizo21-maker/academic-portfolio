import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { EmeraldButton } from '../components/ui/EmeraldButton';
import { BuildPhoto, BuildText } from '../components/motion/Build';
import { Tilt3D } from '../components/motion/Tilt3D';
import { ParticlesBackground } from '../components/motion/ParticlesBackground';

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

/** Blok tepadan 3D egilib tushadi va joyiga o'rnashadi */
const drop = (delay: number, height = 70) => ({
  initial: { opacity: 0, y: -height, rotateX: 60 },
  animate: { opacity: 1, y: 0, rotateX: 0 },
  style: { transformPerspective: 1000, transformOrigin: '50% 0%' },
  transition: {
    default: { type: 'spring' as const, stiffness: 190, damping: 18, delay },
    opacity: { duration: 0.2, delay },
  },
});

export const Hero: React.FC = () => {
  const { t, l } = useLanguage();
  const { data } = usePortfolio();
  const { profile } = data;

  const name = l(profile.fullName) || 'Muhammadrizo Rustamov';
  const facts = (profile.keyFacts ?? []).filter((f) => f.value && l(f.label));
  const highlights = (profile.featuredHighlights ?? []).filter((h) => l(h.value));

  return (
    <section id="home" className="relative overflow-hidden pb-16 pt-24 sm:pb-20 sm:pt-36">
      <ParticlesBackground />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 100%, var(--accent-glow), transparent 70%)' }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:px-8">
        <div>
          {l(profile.location) && (
            <motion.p
              {...drop(0.05, 40)}
              className="mb-4 flex items-center gap-1.5 text-sm text-text-secondary"
            >
              <MapPin className="h-4 w-4 text-accent-primary" />
              {l(profile.location)}
            </motion.p>
          )}

          <h1
            aria-label={name}
            className="mb-4 text-[2.5rem] font-bold leading-[1.05] tracking-tight text-text-primary sm:text-6xl"
          >
            <BuildText text={name} delay={0.1} />
          </h1>

          <motion.p {...drop(0.38)} className="mb-5 text-lg font-semibold text-accent-primary sm:text-xl">
            {l(profile.headline)}
          </motion.p>

          <motion.p
            {...drop(0.48)}
            className="mb-8 max-w-[60ch] text-[15px] leading-relaxed text-text-secondary sm:text-base"
          >
            {l(profile.shortBio)}
          </motion.p>

          <motion.div {...drop(0.56)} className="flex flex-wrap items-center gap-3">
            <EmeraldButton
              size="lg"
              icon={<ArrowRight className="h-4 w-4" />}
              iconPosition="right"
              onClick={() => scrollTo('projects')}
            >
              {t.hero.viewProjects}
            </EmeraldButton>
            <EmeraldButton
              size="lg"
              variant="secondary"
              icon={<Mail className="h-4 w-4" />}
              onClick={() => scrollTo('contact')}
            >
              {t.hero.contact}
            </EmeraldButton>
          </motion.div>

          {facts.length > 0 && (
            <dl
              className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-border-subtle border-y border-border-subtle"
            >
              {facts.map((f, i) => (
                <motion.div key={f.id} {...drop(0.64 + i * 0.07, 110)} className="px-3 py-4 first:pl-0 sm:px-5">
                  <dd className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{f.value}</dd>
                  <dt className="mt-1 text-xs leading-snug text-text-secondary sm:text-[13px]">{l(f.label)}</dt>
                </motion.div>
              ))}
            </dl>
          )}
        </div>

        {/* Rasm va qisqa ma'lumot */}
        <Tilt3D
          className="order-first mx-auto w-full max-w-[15rem] sm:max-w-[18rem] lg:order-none lg:max-w-[22rem]"
        >
          <div className="rounded-[24px] border lg:rounded-[28px] border-border-subtle bg-[var(--surface-card)] shadow-glass">
              {profile.avatarUrl ? (
                <BuildPhoto src={profile.avatarUrl} alt={`${name} — ${t.hero.avatarAlt}`} />
              ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center">
                  <span className="text-6xl font-bold text-accent-primary">{initials(name)}</span>
                </div>
              )}
            {highlights.length > 0 && (
              <dl className="hidden divide-y divide-border-subtle px-5 py-1 lg:block">
                {highlights.map((h) => (
                  <div key={h.id} className="py-3">
                    <dt className="text-xs text-text-secondary">{l(h.label)}</dt>
                    <dd className="mt-0.5 text-sm font-medium text-text-primary">{l(h.value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </Tilt3D>
      </div>
    </section>
  );
};

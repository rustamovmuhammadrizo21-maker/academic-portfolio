import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Reveal } from '../components/motion/Reveal';
import { SOCIAL_ICONS, normalizeSocialUrl } from '../components/social/icons';
import { ParticlesBackground } from '../components/motion/ParticlesBackground';

export const Contact: React.FC = () => {
  const { t, l } = useLanguage();
  const { socialLinks } = usePortfolio().data;
  const [copied, setCopied] = useState<string | null>(null);

  if (socialLinks.length === 0) return null;

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <Section id="contact">
      {/* NeuroVortex'dagi "Bizning maqsad" bloki uslubida: qora panel, zarrachalar va pastki zumrad nur */}
      <div className="relative mb-10 flex min-h-[320px] items-center justify-center overflow-hidden rounded-[28px] border border-border-subtle bg-black px-6 py-16 sm:mb-14 sm:px-10 sm:py-20">
        <ParticlesBackground tone="dark" fade={false} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4"
          style={{ background: 'radial-gradient(ellipse 55% 65% at 50% 100%, rgba(16,185,129,0.28), transparent 70%)' }}
        />
        <div className="relative [&_h2]:text-white [&_p]:text-neutral-300">
          <SectionHeader title={t.contact.title} subtitle={t.contact.subtitle} align="center" />
        </div>
      </div>
      <Reveal>
        <ul className="mx-auto max-w-3xl divide-y divide-border-subtle border-y border-border-subtle">
          {socialLinks.map((link) => {
            const Icon = SOCIAL_ICONS[link.platform] ?? SOCIAL_ICONS.Other;
            const href = normalizeSocialUrl(link.platform, link.url);
            const isEmail = link.platform === 'Email';
            return (
              <li key={link.id} className="group flex items-center gap-4 py-4">
                <Icon className="h-5 w-5 shrink-0 text-accent-primary" aria-hidden="true" />
                <a
                  href={href}
                  target={isEmail ? undefined : '_blank'}
                  rel="noreferrer"
                  className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5"
                >
                  <span className="text-[15px] font-semibold text-text-primary transition-colors group-hover:text-accent-primary">
                    {l(link.label) || link.platform}
                  </span>
                  <span className="truncate text-sm text-text-secondary">{link.displayHandle}</span>
                </a>
                {isEmail && (
                  <button
                    type="button"
                    onClick={() => copy(link.id, href.replace(/^mailto:/, ''))}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-text-secondary transition-colors hover:text-accent-primary"
                    aria-label={t.contact.copy}
                  >
                    {copied === link.id ? (
                      <>
                        <Check className="h-4 w-4 text-accent-primary" /> {t.contact.copied}
                      </>
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-primary"
                  aria-hidden="true"
                />
              </li>
            );
          })}
        </ul>
      </Reveal>
    </Section>
  );
};

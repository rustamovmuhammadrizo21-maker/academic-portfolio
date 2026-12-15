import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, MessageCircle } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { fadeUpItem, Stagger } from '../components/motion/Reveal';
import { Magnetic } from '../components/motion/Magnetic';
import { SOCIAL_ICONS, normalizeSocialUrl } from '../components/social/icons';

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
      <SectionHeader
        eyebrow={t.contact.eyebrow}
        title={t.contact.title}
        subtitle={t.contact.subtitle}
        icon={<MessageCircle className="h-3.5 w-3.5" />}
      />
      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
        {socialLinks.map((link) => {
          const Icon = SOCIAL_ICONS[link.platform] ?? SOCIAL_ICONS.Other;
          const href = normalizeSocialUrl(link.platform, link.url);
          const isEmail = link.platform === 'Email';
          return (
            <motion.div key={link.id} variants={fadeUpItem}>
              <SpotlightCard padding="sm" className="group h-full">
                <div className="flex items-center gap-4">
                  <Magnetic strength={0.35}>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-highlight)] bg-[var(--accent-soft)] text-accent-primary transition-all duration-300 group-hover:bg-accent-primary group-hover:text-[var(--accent-contrast-text)]">
                      <Icon className="h-5 w-5" />
                    </span>
                  </Magnetic>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-primary">
                      {link.platform}
                    </p>
                    <p className="text-sm font-semibold text-text-primary">{l(link.label)}</p>
                    <p className="truncate text-xs text-text-secondary">{link.displayHandle}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <a
                    href={href}
                    target={isEmail ? undefined : '_blank'}
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:border-border-highlight hover:text-accent-primary"
                  >
                    {isEmail ? t.contact.email : t.contact.open}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  {isEmail && (
                    <button
                      type="button"
                      onClick={() => copy(link.id, href.replace(/^mailto:/, ''))}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-border-highlight hover:text-accent-primary"
                      aria-label={t.contact.copy}
                    >
                      {copied === link.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-accent-primary" /> {t.contact.copied}
                        </>
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </Stagger>
    </Section>
  );
};

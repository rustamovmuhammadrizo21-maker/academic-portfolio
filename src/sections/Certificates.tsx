import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarDays, ExternalLink, FileText, Maximize2, ScrollText, ZoomIn } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { usePortfolio } from '../hooks/usePortfolio';
import { Section } from '../components/ui/Section';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SpotlightCard } from '../components/motion/SpotlightCard';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import type { CertificateItem } from '../types/portfolio';

export const Certificates: React.FC = () => {
  const { t, l } = useLanguage();
  const { certificates } = usePortfolio().data;
  const [open, setOpen] = useState<CertificateItem | null>(null);

  if (certificates.length === 0) return null;

  return (
    <Section id="certificates">
      <SectionHeader
        eyebrow={t.certificates.eyebrow}
        title={t.certificates.title}
        subtitle={t.certificates.subtitle}
        icon={<ScrollText className="h-3.5 w-3.5" />}
      />

      <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {certificates.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 40, rotateX: 18 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.8, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1000 }}
          >
            <SpotlightCard tilt padding="none" className="group flex flex-col">
              <button
                type="button"
                onClick={() => setOpen(c)}
                className="relative block w-full overflow-hidden rounded-t-2xl border-b border-border-subtle bg-[var(--surface-elevated)]"
                aria-label={t.certificates.view}
              >
                {c.imageUrl ? (
                  /* Rasm o'z nisbatida, kesilmasdan to'liq ko'rsatiladi (tik ham, yotiq ham) */
                  <img
                    src={c.imageUrl}
                    alt={c.originalTitle}
                    loading="lazy"
                    className="block h-auto w-full transition-[filter] duration-500 group-hover:brightness-[0.85]"
                  />
                ) : (
                  <div className="bg-grid flex aspect-[4/3] w-full items-center justify-center">
                    <ScrollText className="h-10 w-10 text-accent-primary/60" />
                  </div>
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/30 group-hover:opacity-100">
                  <span className="flex items-center gap-2 rounded-xl bg-[var(--surface-glass-strong)] px-3 py-1.5 text-xs font-medium text-text-primary shadow-glass">
                    <ZoomIn className="h-4 w-4 text-accent-primary" /> {t.certificates.view}
                  </span>
                </span>
              </button>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {c.issueDate && (
                    <Badge variant="emerald" icon={<CalendarDays className="h-3 w-3" />}>
                      {c.issueDate}
                    </Badge>
                  )}
                  {c.credentialId && (
                    <span className="font-mono text-[11px] text-text-secondary">
                      {t.certificates.id}: {c.credentialId}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-semibold leading-snug text-text-primary">{c.originalTitle}</h3>
                {c.issuingOrganization && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-accent-primary">
                    <BadgeCheck className="h-4 w-4" /> {c.issuingOrganization}
                  </p>
                )}
                {l(c.localizedDescription) && (
                  <p className="line-clamp-3 mt-3 text-sm leading-relaxed text-text-secondary">
                    {l(c.localizedDescription)}
                  </p>
                )}
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(open)}
        onClose={() => setOpen(null)}
        title={open?.originalTitle ?? ''}
        closeLabel={t.nav.close}
        maxWidthClass="max-w-4xl"
      >
        {open && (
          <div className="space-y-5">
            {open.imageUrl && (
              <div className="flex flex-col items-center gap-2">
                {/* Butun sertifikat bir qarashda ko'rinadi: balandligi ekranga sig'adi */}
                <motion.img
                  src={open.imageUrl}
                  alt={open.originalTitle}
                  className="mx-auto block h-auto max-h-[68vh] w-auto max-w-full rounded-xl border border-border-subtle object-contain"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                />
                <a
                  href={open.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-text-secondary transition-colors hover:text-accent-primary"
                >
                  <Maximize2 className="h-3.5 w-3.5" /> {t.certificates.fullSize}
                </a>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
              {open.issuingOrganization && (
                <span className="flex items-center gap-1.5 text-accent-primary">
                  <BadgeCheck className="h-4 w-4" /> {open.issuingOrganization}
                </span>
              )}
              {open.issueDate && <span>• {open.issueDate}</span>}
              {open.credentialId && (
                <span className="font-mono">
                  • {t.certificates.id}: {open.credentialId}
                </span>
              )}
            </div>
            {l(open.localizedDescription) && (
              <p className="text-[15px] leading-relaxed text-text-secondary">{l(open.localizedDescription)}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {open.pdfUrl && (
                <a href={open.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-accent-primary px-4 py-2 text-sm font-medium text-[var(--accent-contrast-text)] hover:bg-accent-secondary">
                  <FileText className="h-4 w-4" /> {t.certificates.pdf}
                </a>
              )}
              {open.credentialUrl && (
                <a href={open.credentialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-4 py-2 text-sm font-medium text-text-primary hover:border-border-highlight hover:text-accent-primary">
                  <ExternalLink className="h-4 w-4" /> {t.certificates.verify}
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </Section>
  );
};

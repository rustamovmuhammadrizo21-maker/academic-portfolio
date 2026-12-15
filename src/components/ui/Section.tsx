import React from 'react';

interface SectionProps {
  id: string;
  children: React.ReactNode;
  className?: string;
}

export const Section: React.FC<SectionProps> = ({ id, children, className = '' }) => (
  <section id={id} className={`relative scroll-mt-24 py-20 sm:py-28 ${className}`}>
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">{children}</div>
  </section>
);

/** Matndagi bo'sh qatorlarni paragraflarga ajratadi. */
export const Paragraphs: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => (
  <>
    {text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p, i) => (
        <p key={i} className={`whitespace-pre-line ${className}`}>
          {p}
        </p>
      ))}
  </>
);

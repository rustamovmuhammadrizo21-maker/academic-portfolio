import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'emerald' | 'neutral' | 'outline';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  icon,
  className = '',
}) => {
  const variantStyles =
    variant === 'emerald'
      ? 'bg-[var(--accent-soft)] text-accent-primary border border-[var(--border-highlight)]'
      : variant === 'outline'
      ? 'bg-transparent text-text-secondary border border-border-subtle'
      : 'surface-elevated text-text-secondary';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-medium tracking-tight ${variantStyles} ${className}`}
    >
      {icon && <span className="shrink-0 text-accent-primary">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
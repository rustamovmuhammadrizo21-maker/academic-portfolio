import React from 'react';
import { Loader2 } from 'lucide-react';

interface EmeraldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
}

const sizeStyles: Record<NonNullable<EmeraldButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs gap-1.5 rounded-xl',
  md: 'px-5 py-2.5 text-sm gap-2 rounded-xl',
  lg: 'px-6 py-3.5 text-base gap-2.5 rounded-2xl',
};

export const EmeraldButton: React.FC<EmeraldButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  className = '',
  children,
  disabled,
  ...rest
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-medium transition-all duration-200 select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

  const variantClasses =
    variant === 'primary'
      ? 'bg-accent-primary text-[var(--accent-contrast-text)] hover:bg-accent-secondary shadow-emerald'
      : variant === 'secondary'
      ? 'glass-card text-text-primary hover:border-border-highlight hover:text-accent-primary'
      : 'text-text-secondary hover:text-text-primary hover:bg-[var(--accent-soft)]';

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeStyles[size]} ${variantClasses} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {!isLoading && icon && iconPosition === 'right' && (
        <span className="shrink-0">{icon}</span>
      )}
    </button>
  );
};
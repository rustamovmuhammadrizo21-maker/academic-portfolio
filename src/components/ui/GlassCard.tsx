import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  as?: 'div' | 'article' | 'section';
}

const paddingMap: Record<NonNullable<GlassCardProps['padding']>, string> = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-6 sm:p-7',
  lg: 'p-7 sm:p-9',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  interactive = false,
  padding = 'md',
  as: Component = 'div',
  className = '',
  ...rest
}) => {
  return (
    <Component
      className={`glass-card rounded-2xl ${
        interactive ? 'glass-card-interactive' : ''
      } ${paddingMap[padding]} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
};
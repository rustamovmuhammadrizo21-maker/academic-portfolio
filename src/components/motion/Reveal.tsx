import React from 'react';
import { motion, type Variants } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article';
  once?: boolean;
}

/** Element ekranga kirganda yumshoq ko'tarilib, xiralikdan ochiladi. */
export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  y = 28,
  x = 0,
  className,
  as = 'div',
  once = true,
}) => {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </Component>
  );
};

export const staggerContainer = (stagger = 0.09, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
};

export const scaleInItem: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 18 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

export const Stagger: React.FC<StaggerProps> = ({ children, className, stagger, delay }) => (
  <motion.div
    className={className}
    variants={staggerContainer(stagger, delay)}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
  >
    {children}
  </motion.div>
);

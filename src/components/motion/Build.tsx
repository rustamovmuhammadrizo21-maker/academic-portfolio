import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * "Qurilish" harakatlari: bo'laklar tepadan 3D holatda tushib, joyiga o'rnashadi.
 * Faqat transform va opacity ishlatiladi, shuning uchun sahifa qotmaydi.
 */

/* Bir vaqtda ko'ringan bloklar navbat bilan tushadi, yakka ko'ringani esa kutmaydi. */
let nextSlot = 0;
function takeSlot() {
  const now = performance.now();
  const at = Math.min(Math.max(now, nextSlot), now + 420);
  nextSlot = at + 75;
  return (at - now) / 1000;
}

interface DropProps {
  children: React.ReactNode;
  as?: 'div' | 'li';
  /** Joyida turadigan tashqi element klasslari (chiziqlar, to'r) */
  className?: string;
  /** Tushadigan ichki element klasslari */
  innerClassName?: string;
  /** Yirik bloklar balandroqdan va ko'proq egilib tushadi */
  size?: 'sm' | 'lg';
}

export const Drop: React.FC<DropProps> = ({ children, as: Tag = 'div', className, innerClassName, size = 'sm' }) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  const [delay, setDelay] = useState<number | null>(null);

  useEffect(() => {
    if (inView) setDelay((d) => d ?? takeSlot());
  }, [inView]);

  const big = size === 'lg';
  return (
    <Tag ref={ref as never} className={className}>
      <motion.div
        className={innerClassName}
        style={{ transformPerspective: 1100, transformOrigin: '50% 0%' }}
        initial={{ opacity: 0, y: big ? -150 : -64, rotateX: big ? 48 : 58 }}
        animate={delay === null ? undefined : { opacity: 1, y: 0, rotateX: 0 }}
        transition={{
          default: { type: 'spring', stiffness: big ? 130 : 190, damping: big ? 16 : 19, delay: delay ?? 0 },
          opacity: { duration: 0.22, delay: delay ?? 0 },
        }}
      >
        {children}
      </motion.div>
    </Tag>
  );
};

/** Harflar tepadan birma-bir tushib so'zni quradi. Ota element aria-label olishi kerak. */
export const BuildText: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  const words = text.split(/\s+/).filter(Boolean);
  const total = words.join('').length;
  let n = 0;
  return (
    <span ref={ref} aria-hidden="true">
      {words.map((word, w) => (
        <React.Fragment key={`${w}-${word}`}>
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch, c) => {
              // kechikishlar oxiriga qarab qisqaradi: metronom emas, to'lqin
              const at = delay + 0.5 * Math.sqrt(n++ / Math.max(total, 14));
              return (
                <motion.span
                  key={c}
                  className="inline-block"
                  style={{ transformPerspective: 500, transformOrigin: '50% 100%' }}
                  initial={{ opacity: 0, y: '-1.3em', rotateX: 80 }}
                  animate={inView ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
                  transition={{
                    default: { type: 'spring', stiffness: 260, damping: 17, delay: at },
                    opacity: { duration: 0.12, delay: at },
                  }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>{' '}
        </React.Fragment>
      ))}
    </span>
  );
};

const COLS = 4;
const ROWS = 5;

/** Rasm g'ishtlardan quriladi: pastki qatordan boshlab tepadan tushadi, tugagach oddiy rasm qoladi. */
export const BuildPhoto: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<'wait' | 'build' | 'done'>('wait');
  const img = useRef<HTMLImageElement>(null);

  const start = () => setPhase((p) => (p === 'wait' ? (reduce ? 'done' : 'build') : p));

  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth > 0) start();
  });
  useEffect(() => {
    if (phase !== 'build') return;
    const timer = setTimeout(() => setPhase('done'), 1900);
    return () => clearTimeout(timer);
  }, [phase]);

  const bricks = useMemo(
    () =>
      Array.from({ length: COLS * ROWS }, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const fromBottom = ROWS - 1 - row;
        // har qatorda ustunlar tartibi boshqacha, terilayotgan g'isht kabi
        const turn = (col * 3 + row * 2) % COLS;
        return { col, row, delay: fromBottom * 0.17 + turn * 0.045, side: ((i * 37) % 11) - 5 };
      }),
    []
  );

  return (
    <div className="relative aspect-[4/5] w-full">
      <img
        ref={img}
        src={src}
        alt={alt}
        loading="eager"
        onLoad={start}
        onError={() => setPhase('done')}
        className={`h-full w-full rounded-t-[23px] object-cover lg:rounded-t-[27px] ${phase === 'done' ? '' : 'opacity-0'}`}
      />
      {phase === 'build' && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {bricks.map(({ col, row, delay, side }) => (
            <motion.div
              key={`${col}-${row}`}
              className="absolute overflow-hidden"
              style={{
                left: `${(col * 100) / COLS}%`,
                top: `${(row * 100) / ROWS}%`,
                width: `${100 / COLS + 0.15}%`,
                height: `${100 / ROWS + 0.15}%`,
                transformPerspective: 700,
                borderTopLeftRadius: row === 0 && col === 0 ? 24 : 0,
                borderTopRightRadius: row === 0 && col === COLS - 1 ? 24 : 0,
              }}
              initial={{ opacity: 0, y: -340, rotateX: 70, rotateY: side * 9, rotateZ: side * 3 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0 }}
              transition={{
                default: { type: 'spring', stiffness: 150, damping: 18, delay },
                opacity: { duration: 0.15, delay },
              }}
            >
              <img
                src={src}
                alt=""
                className="absolute max-w-none object-cover"
                style={{
                  width: `${COLS * 100}%`,
                  height: `${ROWS * 100}%`,
                  left: `${-col * 100}%`,
                  top: `${-row * 100}%`,
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

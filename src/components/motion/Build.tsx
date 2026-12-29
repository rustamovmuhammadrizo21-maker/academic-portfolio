import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * "Qurilish" harakatlari: bo'laklar tepadan 3D holatda tushib, joyiga o'rnashadi.
 * Faqat transform va opacity ishlatiladi, shuning uchun sahifa qotmaydi.
 */

/**
 * Umumiy navbat: ekranga kirgan bo'laklar sahifadagi tartibi bo'yicha birin-ketin tushadi.
 * Tez surilib, tepada qolib ketgan bo'laklar kutmasdan joyiga qo'yiladi.
 */
interface Turn {
  el: HTMLElement;
  /** Keyingi bo'lakkacha tanaffus, ms */
  gap: number;
  go: () => void;
}
let waiting: Turn[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function step() {
  waiting = waiting.filter((t) => {
    if (t.el.getBoundingClientRect().bottom >= 0) return true;
    t.go();
    return false;
  });
  waiting.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const next = waiting.shift();
  if (!next) {
    timer = null;
    return;
  }
  next.go();
  // navbat uzaysa sur'at tezlashadi: odam bo'sh joyga qarab qolmasin
  const pace = waiting.length > 8 ? 0.5 : waiting.length > 4 ? 0.75 : 1;
  timer = setTimeout(step, next.gap * pace);
}

/** Karta yaqinlashganda rasmlarini oldindan yuklaydi: tushayotganda o'lchami sakramasin. */
function useImagesReady(ref: React.RefObject<HTMLElement>, needed: boolean) {
  const near = useInView(ref, { once: true, margin: '200px 0px 900px 0px' });
  const [ready, setReady] = useState(!needed);

  useEffect(() => {
    if (ready || !near || !ref.current) return;
    let live = true;
    const done = () => live && setReady(true);
    const loads = [...ref.current.querySelectorAll('img')].map((img) => {
      img.loading = 'eager';
      return img.decode().catch(() => undefined);
    });
    void Promise.all(loads).then(done);
    const limit = setTimeout(done, 2500); // sekin internetda ham karta yashirin qolmaydi
    return () => {
      live = false;
      clearTimeout(limit);
    };
  }, [near, ready, ref]);

  return ready;
}

function useTurn(ref: React.RefObject<HTMLElement>, gap: number, queued = true, big = false) {
  const ready = useImagesReady(ref, big);
  // yirik karta ancak ekranga yetarlicha kirganda tushadi, aks holda tushishi ko'rinmay qoladi
  const seen = useInView(ref, { once: true, margin: big ? '0px 0px -22% 0px' : '0px 0px -10% 0px' });
  const inView = seen && ready;
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!inView || on || !el) return;
    if (reduce || !queued) {
      setOn(true);
      return;
    }
    const turn: Turn = { el, gap, go: () => setOn(true) };
    waiting.push(turn);
    // qisqa kutish: bir kadrda ko'ringanlar avval tartiblanib olsin
    if (!timer) timer = setTimeout(step, 40);
    return () => {
      waiting = waiting.filter((t) => t !== turn);
    };
  }, [inView, on, reduce, queued, gap, ref]);

  return on;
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
  const big = size === 'lg';
  const on = useTurn(ref, big ? 420 : 190, true, big);
  return (
    <Tag ref={ref as never} className={className}>
      <motion.div
        className={innerClassName}
        style={{ transformPerspective: 1100, transformOrigin: '50% 0%' }}
        initial={{ opacity: 0, y: big ? -90 : -64, rotateX: big ? 24 : 58 }}
        animate={on ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
        transition={{
          default: { type: 'spring', stiffness: big ? 105 : 160, damping: big ? 19 : 18 },
          opacity: { duration: big ? 0.35 : 0.22 },
        }}
      >
        {children}
      </motion.div>
    </Tag>
  );
};

/** Harflar tepadan birma-bir tushib so'zni quradi. Ota element aria-label olishi kerak. */
export const BuildText: React.FC<{ text: string; delay?: number; queued?: boolean }> = ({
  text,
  delay = 0,
  queued = false,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const on = useTurn(ref, 420, queued);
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
                  animate={on ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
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

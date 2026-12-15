import React, { useEffect, useRef } from 'react';

let grainUrl: string | null = null;

/** 128×128 donador tekstura bir marta yaratiladi va keshlanadi. */
function getGrainUrl(): string | null {
  if (grainUrl) return grainUrl;
  try {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    grainUrl = canvas.toDataURL('image/png');
    return grainUrl;
  } catch {
    return null;
  }
}

/**
 * Sayt foni: mat donador tekstura, sekin suzuvchi zumrad "aurora" nurlari,
 * nozik to'r chiziqlari va sichqoncha ortidan yuruvchi yumshoq yorug'lik.
 * Hammasi faqat transform/opacity bilan animatsiya qilinadi (GPU uchun yengil).
 */
export const AmbientBackground: React.FC = () => {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const url = getGrainUrl();
    if (url) document.documentElement.style.setProperty('--grain-image', `url(${url})`);
  }, []);

  useEffect(() => {
    const el = glowRef.current;
    if (!el) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let cx = tx;
    let cy = ty;

    const tick = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      el.style.transform = `translate3d(${(cx - 300).toFixed(1)}px, ${(cy - 300).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    el.style.opacity = '1';
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="matte-grain-overlay" aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="aurora aurora-1" />
        <div className="aurora aurora-2" />
        <div ref={glowRef} className="cursor-glow" />
      </div>
    </>
  );
};

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * 3D g'ishtlardan quriladigan MR logotipi (Three.js).
 * Kutubxona faqat blok yaqinlashganda yuklanadi, ekrandan chiqqanda chizish to'xtaydi.
 * Bosilsa, logotip qaytadan quriladi.
 */
export const BrickLogo: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let scene: ReturnType<typeof import('./brickLogoScene').createBrickLogo> | null = null;
    let loading = false;
    let visible = false;
    let gone = false;

    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const { createBrickLogo } = await import('./brickLogoScene');
        if (gone) return;
        scene = createBrickLogo(canvas, Boolean(reduce));
        scene.resize(canvas.clientWidth, canvas.clientHeight);
        if (visible) scene.play();
      } catch {
        // WebGL yo'q yoki yuklanmadi: panel logotipsiz ham to'liq ishlaydi
      }
    };

    const near = new IntersectionObserver(([e]) => e.isIntersecting && void load(), { rootMargin: '600px 0px' });
    const seen = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) scene?.play();
        else scene?.pause();
      },
      { threshold: 0.35 }
    );
    near.observe(canvas);
    seen.observe(canvas);
    const ro = new ResizeObserver(() => scene?.resize(canvas.clientWidth, canvas.clientHeight));
    ro.observe(canvas);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      scene?.aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => scene?.aim(0, 0);
    const click = () => scene?.rebuild();
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('click', click);

    return () => {
      gone = true;
      near.disconnect();
      seen.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('click', click);
      scene?.dispose();
    };
  }, [reduce]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block cursor-pointer ${className}`} />;
};

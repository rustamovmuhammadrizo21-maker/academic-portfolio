import React, { useEffect, useRef } from 'react';

/**
 * Hero fonidagi zumrad "yulduzlar turkumi": nuqtalar sekin suzadi,
 * yaqin nuqtalar chiziq bilan bog'lanadi, sichqoncha yaqinida yorqinlashadi.
 *
 * Tezlik uchun:
 *  - chiziqlar 4 ta shaffoflik guruhiga bo'linib, har guruh BITTA stroke() bilan chiziladi;
 *  - nuqtalar soni ekran o'lchamiga qarab cheklanadi, DPR ≤ 1.5;
 *  - kadrlar orasidagi vaqt hisobga olinadi (sekin kompyuterda ham harakat tekis);
 *  - ekrandan chiqsa yoki tab yashirilsa to'liq to'xtaydi; reduced-motion da statik.
 */
export const ParticleField: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let width = 0;
    let height = 0;
    let n = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let vxs = new Float32Array(0);
    let vys = new Float32Array(0);
    let rs = new Float32Array(0);
    let raf = 0;
    let visible = true;
    let lastT = 0;
    const mouse = { x: -9999, y: -9999 };

    const LINK = 115;
    const LINK2 = LINK * LINK;
    const BUCKETS = 4;
    const bucketPaths: Path2D[] = [];

    let rgb = '52,211,153';
    const readColor = () => {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim();
      const m = hex.replace('#', '').match(/^([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
      rgb = m ? `${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)}` : '52,211,153';
    };
    readColor();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const max = coarse ? 28 : 46;
      n = Math.round(Math.min(max, Math.max(18, (width * height) / 26000)));
      xs = new Float32Array(n);
      ys = new Float32Array(n);
      vxs = new Float32Array(n);
      vys = new Float32Array(n);
      rs = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        xs[i] = Math.random() * width;
        ys[i] = Math.random() * height;
        vxs[i] = (Math.random() - 0.5) * 16; // px / sekund
        vys[i] = (Math.random() - 0.5) * 16;
        rs[i] = Math.random() * 1.3 + 0.7;
      }
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduce) {
        for (let i = 0; i < n; i++) {
          let x = xs[i] + vxs[i] * dt;
          let y = ys[i] + vys[i] * dt;
          if (x < -10) x = width + 10;
          else if (x > width + 10) x = -10;
          if (y < -10) y = height + 10;
          else if (y > height + 10) y = -10;

          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 12100 && d2 > 1) {
            const d = Math.sqrt(d2);
            const f = (1 - d / 110) * 40 * dt;
            x += (dx / d) * f;
            y += (dy / d) * f;
          }
          xs[i] = x;
          ys[i] = y;
        }
      }

      for (let b = 0; b < BUCKETS; b++) bucketPaths[b] = new Path2D();
      for (let i = 0; i < n; i++) {
        const xi = xs[i];
        const yi = ys[i];
        for (let j = i + 1; j < n; j++) {
          const dx = xi - xs[j];
          const dy = yi - ys[j];
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK2) {
            const strength = 1 - d2 / LINK2; // 0..1
            const b = Math.min(BUCKETS - 1, (strength * BUCKETS) | 0);
            const path = bucketPaths[b];
            path.moveTo(xi, yi);
            path.lineTo(xs[j], ys[j]);
          }
        }
      }
      ctx.lineWidth = 0.7;
      for (let b = 0; b < BUCKETS; b++) {
        ctx.strokeStyle = `rgba(${rgb},${(((b + 1) / BUCKETS) * 0.22).toFixed(3)})`;
        ctx.stroke(bucketPaths[b]);
      }

      const dots = new Path2D();
      const bright = new Path2D();
      for (let i = 0; i < n; i++) {
        const near = Math.abs(xs[i] - mouse.x) < 140 && Math.abs(ys[i] - mouse.y) < 140;
        const target = near ? bright : dots;
        const r = near ? rs[i] + 0.8 : rs[i];
        target.moveTo(xs[i] + r, ys[i]);
        target.arc(xs[i], ys[i], r, 0, Math.PI * 2);
      }
      ctx.fillStyle = `rgba(${rgb},0.55)`;
      ctx.fill(dots);
      ctx.fillStyle = `rgba(${rgb},0.95)`;
      ctx.fill(bright);
    };

    const FRAME_MS = 1000 / 32; // nuqtalar sekin suzadi — 30 kadr/s yetarli, protsessor ikki barobar kam ishlaydi
    const loop = (t: number) => {
      if (lastT && t - lastT < FRAME_MS) {
        raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
        return;
      }
      const dt = lastT ? Math.min(0.08, (t - lastT) / 1000) : 1 / 30;
      lastT = t;
      draw(dt);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
      else raf = 0;
    };

    const start = () => {
      if (reduce) {
        draw(0);
        return;
      }
      if (raf) return;
      lastT = 0;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    start();

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduce) draw(0);
      }, 120);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    const mo = new MutationObserver(() => {
      readColor();
      if (reduce) draw(0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className={`pointer-events-none ${className}`} aria-hidden="true" />;
};

import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';

/**
 * NeuroVortex Edu saytidagi fon bilan bir xil: React Bits WebGL zarrachalari
 * (porlovchi, miltillovchi nuqtalar, nozik bog'lanish chiziqlari, sichqonchadan qochish).
 * WebGL kodi alohida bo'lakda, kerak bo'lgandagina yuklanadi.
 */
const Particles = lazy(() => import('../reactbits/Particles'));

/** Sayt palitrasi: zumrad + oq (tungi rejim), zumrad soyalari (kunduzgi rejim) */
const DARK_COLORS = ['#10b981', '#34d399', '#6ee7b7', '#ffffff'];
const LIGHT_COLORS = ['#047857', '#059669', '#10b981'];

/** Kamera 20 birlik masofada: ekran markazidagi tekislikda ko'rinadigan yarim balandlik ≈ 2.63 birlik */
const HALF_VIEW = 20 * Math.tan((7.5 * Math.PI) / 180);

/** Blok o'lchamiga qarab: zarrachalar butun kenglik bo'ylab tarqaladi, zichlik esa bir xil qoladi */
function fieldFor(aspect: number) {
  const spread = Math.max(4, HALF_VIEW * Math.max(aspect, 1) * 1.35);
  const visible = Math.min(1, (HALF_VIEW / spread) * ((HALF_VIEW * aspect) / spread) * 1.3);
  const target = Math.min(110, Math.max(50, 28 * aspect));
  return { spread, count: Math.min(900, Math.round(target / Math.max(visible, 0.05))) };
}

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface ParticlesBackgroundProps {
  /** "auto" — sahifa mavzusiga moslashadi; "dark" — har doim qora blok uchun */
  tone?: 'auto' | 'dark';
  /** pastga qarab asta yo'qolsin */
  fade?: boolean;
  className?: string;
}

export const ParticlesBackground: React.FC<ParticlesBackgroundProps> = ({
  tone = 'auto',
  fade = true,
  className = '',
}) => {
  const { theme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  // nisbat 0.25 qadam bilan yaxlitlanadi: o'lcham sal o'zgarganda zarrachalar qayta yaratilmaydi
  const [aspect, setAspect] = useState<number | null>(null);
  const [supported] = useState(webglAvailable);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setAspect(Math.round((width / height) * 4) / 4);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const light = tone === 'auto' && theme !== 'dark';
  const field = aspect ? fieldFor(aspect) : null;
  const small = aspect !== null && aspect < 2;

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${
        fade ? '[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]' : ''
      } ${className}`}
    >
      {field && supported && (
        <Suspense fallback={null}>
          <Particles
            key={`${light ? 'l' : 'd'}-${aspect}`}
            particleCount={field.count}
            particleSpread={field.spread}
            speed={0.08}
            particleColors={light ? LIGHT_COLORS : DARK_COLORS}
            lightMode={light}
            alphaParticles
            particleBaseSize={small ? 80 : 95}
            sizeRandomness={0.9}
            glow={light ? 0.35 : 0.65}
            twinkle={0.35}
            connections
            connectionDistance={small ? 70 : 90}
            moveParticlesOnHover
            particleHoverFactor={0.6}
            hoverEffect="repel"
            hoverRadius={120}
            clickBurst={false}
            opacity={light ? 0.75 : 0.85}
            pixelRatio={Math.min(window.devicePixelRatio || 1, 1.5)}
          />
        </Suspense>
      )}
    </div>
  );
};

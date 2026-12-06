import React, { useEffect, useRef } from 'react';

interface BokehLight {
  nx: number;
  ny: number;
  radius: number;
  color: string;
  alpha: number;
  vx: number;
  vy: number;
  depth: number;
  phase: number;
}

const LIGHTS: BokehLight[] = [
  { nx: 0.12, ny: 0.18, radius: 110, color: '20, 184, 166', alpha: 0.16, vx: 0.008, vy: 0.005, depth: 0.18, phase: 0.0 },
  { nx: 0.85, ny: 0.14, radius: 135, color: '147, 51, 234', alpha: 0.13, vx: -0.006, vy: 0.007, depth: 0.25, phase: 1.2 },
  { nx: 0.52, ny: 0.26, radius: 90, color: '245, 158, 11', alpha: 0.11, vx: 0.005, vy: -0.004, depth: 0.12, phase: 2.4 },
  { nx: 0.22, ny: 0.52, radius: 140, color: '244, 63, 94', alpha: 0.12, vx: 0.007, vy: -0.006, depth: 0.22, phase: 3.1 },
  { nx: 0.78, ny: 0.48, radius: 120, color: '20, 184, 166', alpha: 0.14, vx: -0.007, vy: -0.005, depth: 0.15, phase: 0.8 },
  { nx: 0.10, ny: 0.82, radius: 130, color: '147, 51, 234', alpha: 0.12, vx: 0.006, vy: 0.004, depth: 0.20, phase: 4.1 },
  { nx: 0.62, ny: 0.78, radius: 150, color: '245, 158, 11', alpha: 0.10, vx: -0.005, vy: 0.006, depth: 0.28, phase: 1.9 },
  { nx: 0.90, ny: 0.86, radius: 105, color: '244, 63, 94', alpha: 0.12, vx: -0.006, vy: -0.005, depth: 0.16, phase: 2.7 },
  // Luzes menores em primeiro plano (efeito bokeh de rua iluminada)
  { nx: 0.36, ny: 0.12, radius: 34, color: '245, 158, 11', alpha: 0.18, vx: 0.010, vy: 0.004, depth: 0.35, phase: 0.5 },
  { nx: 0.68, ny: 0.32, radius: 26, color: '20, 184, 166', alpha: 0.20, vx: -0.009, vy: 0.006, depth: 0.40, phase: 2.2 },
  { nx: 0.16, ny: 0.68, radius: 30, color: '244, 63, 94', alpha: 0.16, vx: 0.008, vy: -0.007, depth: 0.38, phase: 3.7 },
  { nx: 0.82, ny: 0.66, radius: 38, color: '245, 158, 11', alpha: 0.15, vx: -0.008, vy: -0.005, depth: 0.32, phase: 1.4 }
];

export const AmbientLightBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let scrollY = window.scrollY;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });

    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      LIGHTS.forEach((light) => {
        if (!prefersReducedMotion) {
          light.nx = (light.nx + light.vx * dt + 1) % 1;
          light.ny = (light.ny + light.vy * dt + 1) % 1;
        }

        const parallaxOffset = ((scrollY * light.depth) % (height + light.radius * 2));
        const x = light.nx * width;
        let y = (light.ny * height - parallaxOffset + height * 2) % (height + light.radius * 2) - light.radius;
        if (y < -light.radius) y += height + light.radius * 2;

        const breathe = prefersReducedMotion ? 1 : 0.88 + Math.sin(t * 0.9 + light.phase) * 0.12;
        const r = light.radius * breathe;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, `rgba(${light.color}, ${(light.alpha * 1.15).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(${light.color}, ${(light.alpha * 0.55).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${light.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (prefersReducedMotion) {
      render(performance.now());
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-br from-[#F7F2FF] via-[#FFF7F8] to-[#EEFCF8]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

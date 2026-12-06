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
  { nx: 0.12, ny: 0.16, radius: 130, color: '45, 212, 191', alpha: 0.22, vx: 0.006, vy: 0.004, depth: 0.18, phase: 0.0 },
  { nx: 0.86, ny: 0.14, radius: 150, color: '168, 85, 247', alpha: 0.24, vx: -0.005, vy: 0.006, depth: 0.24, phase: 1.2 },
  { nx: 0.48, ny: 0.28, radius: 100, color: '251, 191, 36', alpha: 0.16, vx: 0.004, vy: -0.003, depth: 0.12, phase: 2.4 },
  { nx: 0.20, ny: 0.54, radius: 145, color: '244, 114, 182', alpha: 0.18, vx: 0.005, vy: -0.005, depth: 0.22, phase: 3.1 },
  { nx: 0.80, ny: 0.52, radius: 135, color: '45, 212, 191', alpha: 0.20, vx: -0.006, vy: -0.004, depth: 0.16, phase: 0.8 },
  { nx: 0.14, ny: 0.84, radius: 140, color: '168, 85, 247', alpha: 0.20, vx: 0.005, vy: 0.003, depth: 0.20, phase: 4.1 },
  { nx: 0.64, ny: 0.80, radius: 155, color: '251, 191, 36', alpha: 0.15, vx: -0.004, vy: 0.005, depth: 0.26, phase: 1.9 },
  { nx: 0.90, ny: 0.86, radius: 115, color: '244, 114, 182', alpha: 0.18, vx: -0.005, vy: -0.004, depth: 0.16, phase: 2.7 },
  // Pontos de luz menores (efeito bokeh de postes na avenida)
  { nx: 0.34, ny: 0.12, radius: 28, color: '251, 191, 36', alpha: 0.32, vx: 0.008, vy: 0.003, depth: 0.35, phase: 0.5 },
  { nx: 0.68, ny: 0.34, radius: 22, color: '45, 212, 191', alpha: 0.35, vx: -0.007, vy: 0.005, depth: 0.40, phase: 2.2 },
  { nx: 0.16, ny: 0.68, radius: 26, color: '244, 114, 182', alpha: 0.28, vx: 0.007, vy: -0.005, depth: 0.38, phase: 3.7 },
  { nx: 0.82, ny: 0.66, radius: 32, color: '251, 191, 36', alpha: 0.28, vx: -0.007, vy: -0.004, depth: 0.32, phase: 1.4 }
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

        const parallaxOffset = (scrollY * light.depth) % (height + light.radius * 2);
        const x = light.nx * width;
        let y = (light.ny * height - parallaxOffset + height * 2) % (height + light.radius * 2) - light.radius;
        if (y < -light.radius) y += height + light.radius * 2;

        const breathe = prefersReducedMotion ? 1 : 0.86 + Math.sin(t * 0.9 + light.phase) * 0.14;
        const r = light.radius * breathe;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, `rgba(${light.color}, ${(light.alpha * 1.1).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(${light.color}, ${(light.alpha * 0.45).toFixed(3)})`);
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
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-br from-[#120A24] via-[#1B1035] to-[#041B2D]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

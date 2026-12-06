import React, { useEffect, useRef } from 'react';

interface NetworkNode {
  nx: number;
  ny: number;
  color: string;
  phase: number;
  speed: number;
}

interface ArcConnection {
  from: number;
  to: number;
  phase: number;
  duration: number;
}

const NODES: NetworkNode[] = [
  { nx: 0.12, ny: 0.18, color: '13, 148, 136', phase: 0.0, speed: 0.45 },
  { nx: 0.86, ny: 0.14, color: '107, 33, 168', phase: 1.4, speed: 0.38 },
  { nx: 0.08, ny: 0.54, color: '225, 29, 72', phase: 2.6, speed: 0.42 },
  { nx: 0.91, ny: 0.48, color: '13, 148, 136', phase: 0.8, speed: 0.36 },
  { nx: 0.18, ny: 0.84, color: '107, 33, 168', phase: 3.1, speed: 0.40 },
  { nx: 0.82, ny: 0.82, color: '13, 148, 136', phase: 1.9, speed: 0.44 },
  { nx: 0.48, ny: 0.12, color: '225, 29, 72', phase: 4.0, speed: 0.35 },
  { nx: 0.52, ny: 0.88, color: '13, 148, 136', phase: 2.2, speed: 0.39 }
];

const CONNECTIONS: ArcConnection[] = [
  { from: 0, to: 6, phase: 0, duration: 7 },
  { from: 6, to: 1, phase: 2.1, duration: 8 },
  { from: 0, to: 2, phase: 1.3, duration: 7.5 },
  { from: 1, to: 3, phase: 3.4, duration: 8.5 },
  { from: 2, to: 4, phase: 0.7, duration: 7.2 },
  { from: 3, to: 5, phase: 2.8, duration: 8.2 },
  { from: 4, to: 7, phase: 1.9, duration: 7.8 },
  { from: 7, to: 5, phase: 3.9, duration: 8.0 }
];

const CURIOSITY_SIGNALS = [
  { text: 'Farmácia 24h ativa', top: '16%', left: '5%', dotClass: 'bg-teal-600', delay: '0s' },
  { text: 'Via iluminada validada', top: '38%', right: '4%', dotClass: 'bg-purple-700', delay: '1.8s' },
  { text: 'Portaria com vigia até 01h', top: '66%', left: '4%', dotClass: 'bg-rose-600', delay: '3.2s' },
  { text: 'Apoio 24h próximo', top: '80%', right: '5%', dotClass: 'bg-teal-600', delay: '2.4s' }
];

export const CityNetworkBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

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

    const onMove = (e: MouseEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    const drawContours = (t: number) => {
      // Curvas topográficas urbanas suaves que respiram lentamente
      const curves = 5;
      for (let i = 0; i < curves; i++) {
        const yBase = height * (0.14 + i * 0.18);
        const shift = Math.sin(t * 0.25 + i * 1.1) * 22;

        ctx.beginPath();
        ctx.moveTo(-40, yBase + shift);
        ctx.bezierCurveTo(
          width * 0.3,
          yBase - 45 - shift,
          width * 0.68,
          yBase + 55 + shift,
          width + 40,
          yBase - 15 - shift * 0.6
        );
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(13, 148, 136, 0.10)' : 'rgba(107, 33, 168, 0.08)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    };

    const render = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);

      // 1. Curvas orgânicas de terreno urbano
      drawContours(prefersReducedMotion ? 0 : t);

      // 2. Halo interativo sutil seguindo o cursor
      if (pointerRef.current.active) {
        const glow = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          pointerRef.current.x,
          pointerRef.current.y,
          240
        );
        glow.addColorStop(0, 'rgba(20, 184, 166, 0.10)');
        glow.addColorStop(1, 'rgba(20, 184, 166, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Arcos de conexão suave entre pontos de proteção
      CONNECTIONS.forEach((conn) => {
        const a = NODES[conn.from];
        const b = NODES[conn.to];
        const ax = a.nx * width;
        const ay = a.ny * height;
        const bx = b.nx * width;
        const by = b.ny * height;
        const mx = (ax + bx) * 0.5;
        const my = (ay + by) * 0.5 - 35;

        const cycle = prefersReducedMotion ? 0.5 : ((t + conn.phase) % conn.duration) / conn.duration;
        const opacity = Math.sin(cycle * Math.PI) * 0.22;

        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.strokeStyle = `rgba(13, 148, 136, ${opacity.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      // 4. Ondas de proteção expandindo nos pontos da rede
      NODES.forEach((node) => {
        const x = node.nx * width;
        const y = node.ny * height;
        const wave = prefersReducedMotion ? 0.35 : (t * node.speed + node.phase) % 1;
        const radius = 6 + wave * 34;
        const alpha = (1 - wave) * 0.24;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${node.color}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${node.color}, 0.55)`;
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (prefersReducedMotion) {
      render(0);
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-br from-[#F3EEFF] via-[#FDF5F7] to-[#E9FBF7]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Micro-sinais flutuantes de curiosidade (visíveis nas laterais em telas médias/grandes) */}
      <div className="hidden lg:block">
        {CURIOSITY_SIGNALS.map((sig, idx) => (
          <div
            key={idx}
            style={{
              top: sig.top,
              left: sig.left,
              right: sig.right,
              animationDelay: sig.delay
            }}
            className="animate-float-slow absolute bg-white/70 backdrop-blur-md border border-white/90 shadow-sm rounded-full px-3 py-1.5 flex items-center gap-2 opacity-75"
          >
            <span className={`w-2 h-2 rounded-full ${sig.dotClass}`} />
            <span className="text-[11px] font-semibold text-[#041B2D]/80 whitespace-nowrap">
              {sig.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

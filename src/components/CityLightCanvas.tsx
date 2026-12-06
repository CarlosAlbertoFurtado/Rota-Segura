import React, { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

interface RoutePath {
  points: Point[];
  totalLength: number;
  segmentLengths: number[];
  color: string;
  glowColor: string;
  speed: number;
  offset: number;
  tailLength: number;
}

interface BeaconNode {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  color: string;
  phase: number;
}

const NORMALIZED_ROUTES: Array<{
  coords: Array<[number, number]>;
  color: string;
  glowColor: string;
  speed: number;
  offset: number;
  tailLength: number;
}> = [
  {
    coords: [
      [-0.05, 0.72],
      [0.18, 0.64],
      [0.42, 0.52],
      [0.68, 0.36],
      [1.05, 0.22]
    ],
    color: 'rgba(13, 148, 136, 0.85)',
    glowColor: 'rgba(20, 184, 166, 0.35)',
    speed: 0.055,
    offset: 0.1,
    tailLength: 0.14
  },
  {
    coords: [
      [-0.04, 0.28],
      [0.24, 0.35],
      [0.52, 0.44],
      [0.78, 0.58],
      [1.06, 0.68]
    ],
    color: 'rgba(107, 33, 168, 0.68)',
    glowColor: 'rgba(147, 51, 234, 0.25)',
    speed: 0.042,
    offset: 0.55,
    tailLength: 0.12
  },
  {
    coords: [
      [0.16, -0.05],
      [0.26, 0.26],
      [0.39, 0.55],
      [0.54, 0.82],
      [0.64, 1.06]
    ],
    color: 'rgba(13, 148, 136, 0.75)',
    glowColor: 'rgba(45, 212, 191, 0.3)',
    speed: 0.048,
    offset: 0.32,
    tailLength: 0.13
  },
  {
    coords: [
      [0.82, -0.05],
      [0.72, 0.28],
      [0.58, 0.56],
      [0.44, 0.84],
      [0.34, 1.06]
    ],
    color: 'rgba(225, 29, 72, 0.55)',
    glowColor: 'rgba(244, 63, 94, 0.22)',
    speed: 0.036,
    offset: 0.78,
    tailLength: 0.11
  },
  {
    coords: [
      [-0.05, 0.88],
      [0.28, 0.81],
      [0.58, 0.74],
      [0.86, 0.64],
      [1.06, 0.52]
    ],
    color: 'rgba(13, 148, 136, 0.65)',
    glowColor: 'rgba(20, 184, 166, 0.24)',
    speed: 0.038,
    offset: 0.88,
    tailLength: 0.11
  }
];

const BEACONS: BeaconNode[] = [
  { x: 0.42, y: 0.52, color: '13, 148, 136', phase: 0 },
  { x: 0.68, y: 0.36, color: '107, 33, 168', phase: 2.1 },
  { x: 0.24, y: 0.35, color: '13, 148, 136', phase: 4.2 },
  { x: 0.58, y: 0.74, color: '225, 29, 72', phase: 1.4 },
  { x: 0.78, y: 0.58, color: '13, 148, 136', phase: 3.3 }
];

function getPointOnPath(route: RoutePath, progress: number): Point {
  const clamped = ((progress % 1) + 1) % 1;
  const targetDist = clamped * route.totalLength;
  let accumulated = 0;

  for (let i = 0; i < route.segmentLengths.length; i++) {
    const segLen = route.segmentLengths[i];
    if (accumulated + segLen >= targetDist || i === route.segmentLengths.length - 1) {
      const localT = segLen > 0 ? (targetDist - accumulated) / segLen : 0;
      const p1 = route.points[i];
      const p2 = route.points[i + 1];
      return {
        x: p1.x + (p2.x - p1.x) * localT,
        y: p1.y + (p2.y - p1.y) * localT
      };
    }
    accumulated += segLen;
  }
  return route.points[0];
}

export const CityLightCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let routes: RoutePath[] = [];

    const buildRoutes = (w: number, h: number): RoutePath[] => {
      return NORMALIZED_ROUTES.map((def) => {
        const points = def.coords.map(([nx, ny]) => ({ x: nx * w, y: ny * h }));
        const segmentLengths: number[] = [];
        let totalLength = 0;
        for (let i = 0; i < points.length - 1; i++) {
          const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
          segmentLengths.push(len);
          totalLength += len;
        }
        return {
          points,
          totalLength,
          segmentLengths,
          color: def.color,
          glowColor: def.glowColor,
          speed: def.speed,
          offset: def.offset,
          tailLength: def.tailLength
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      routes = buildRoutes(width, height);
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };

    const handleMouseLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    let lastTime = performance.now();

    const drawStaticGrid = () => {
      // Malha secundária arquitetônica sutil (ângulo urbano)
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.035)';
      ctx.lineWidth = 1;
      const step = 96;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - height * 0.14, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y + width * 0.06);
        ctx.stroke();
      }

      // Avenidas principais suaves
      routes.forEach((route) => {
        ctx.beginPath();
        ctx.moveTo(route.points[0].x, route.points[0].y);
        for (let i = 1; i < route.points.length; i++) {
          ctx.lineTo(route.points[i].x, route.points[i].y);
        }
        ctx.strokeStyle = 'rgba(13, 148, 136, 0.11)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now / 1000;

      ctx.clearRect(0, 0, width, height);
      drawStaticGrid();

      // Iluminação suave próxima ao cursor
      if (pointerRef.current.active) {
        const grad = ctx.createRadialGradient(
          pointerRef.current.x,
          pointerRef.current.y,
          0,
          pointerRef.current.x,
          pointerRef.current.y,
          220
        );
        grad.addColorStop(0, 'rgba(20, 184, 166, 0.08)');
        grad.addColorStop(1, 'rgba(20, 184, 166, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Pontos de apoio respirando suavemente nas intersecções
      BEACONS.forEach((b) => {
        const bx = b.x * width;
        const by = b.y * height;
        const pulse = (Math.sin(elapsed * 1.4 + b.phase) + 1) * 0.5;
        const radius = 10 + pulse * 16;

        ctx.beginPath();
        ctx.arc(bx, by, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${b.color}, ${0.14 - pulse * 0.1})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${b.color}, 0.55)`;
        ctx.fill();
      });

      // Cometas de luz suaves percorrendo as avenidas
      if (!prefersReducedMotion) {
        routes.forEach((route) => {
          route.offset = (route.offset + route.speed * dt) % 1;
          const head = getPointOnPath(route, route.offset);
          const tailStart = getPointOnPath(route, route.offset - route.tailLength);

          // Cauda luminosa com gradiente contínuo
          const steps = 16;
          for (let s = 0; s < steps; s++) {
            const t1 = route.offset - (route.tailLength * s) / steps;
            const t2 = route.offset - (route.tailLength * (s + 1)) / steps;
            const p1 = getPointOnPath(route, t1);
            const p2 = getPointOnPath(route, t2);
            const alpha = (1 - s / steps) * 0.65;

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = route.color.replace(/[\d.]+\)$/, `${alpha.toFixed(2)})`);
            ctx.lineWidth = 2.4 * (1 - (s / steps) * 0.7);
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          // Halo da ponta do cometa
          const headGlow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 14);
          headGlow.addColorStop(0, route.glowColor);
          headGlow.addColorStop(1, 'rgba(20, 184, 166, 0)');
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 14, 0, Math.PI * 2);
          ctx.fill();

          // Núcleo nítido
          ctx.beginPath();
          ctx.arc(head.x, head.y, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = route.color;
          ctx.fill();

          void tailStart;
        });

        animationFrameId = requestAnimationFrame(render);
      }
    };

    if (prefersReducedMotion) {
      render(performance.now());
    } else {
      animationFrameId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
};

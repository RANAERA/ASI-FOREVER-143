import { useEffect, useRef } from "react";

const COLORS = ["#e9d5ff", "#d8b4fe", "#c084fc", "#a855f7", "#7c3aed"];

type Heart = {
  x: number;
  y: number;
  size: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  alpha: number;
  spin: number;
};

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  spin: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, 0.3);
  ctx.bezierCurveTo(-0.6, -0.35, -1.15, 0.25, 0, 1.05);
  ctx.bezierCurveTo(1.15, 0.25, 0.6, -0.35, 0, 0.3);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.restore();
}

export function HeartField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hearts: Heart[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (w: number, h: number, settled = false): Heart => {
      const max = 160 + Math.random() * 140;
      return {
        x: Math.random() * w,
        y: settled ? Math.random() * h : h * (0.35 + Math.random() * 0.6),
        size: 10 + Math.random() * 28,
        vy: 0.25 + Math.random() * 0.7,
        life: settled ? Math.random() * max * 0.6 : 0,
        max,
        color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0],
        alpha: 0.35 + Math.random() * 0.45,
        spin: (Math.random() - 0.5) * 0.5,
      };
    };

    const paint = (moving: boolean) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      if (moving && hearts.length < 36 && Math.random() < 0.12) hearts.push(spawn(w, h));
      for (let i = hearts.length - 1; i >= 0; i--) {
        const heart = hearts[i];
        if (!heart) continue;
        if (moving) {
          heart.life += 1;
          heart.y -= heart.vy;
          heart.spin *= 0.995;
        }
        const t = heart.life / heart.max;
        const pop = t < 0.16 ? easeOutBack(Math.min(1, t / 0.16)) : 1;
        const fade = t < 0.18 ? t / 0.18 : Math.max(0, 1 - (t - 0.18) / 0.82);
        drawHeart(ctx, heart.x, heart.y, heart.size * pop, heart.color, fade * heart.alpha, heart.spin);
        if (t >= 1) hearts.splice(i, 1);
      }
    };

    resize();
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < (reduce ? 14 : 18); i++) hearts.push(spawn(w, h, true));
    paint(false);

    const onResize = () => {
      resize();
      paint(false);
    };
    window.addEventListener("resize", onResize);
    if (!reduce) {
      const tick = () => {
        paint(true);
        raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}

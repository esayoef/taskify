import { useEffect, useRef } from 'react';

/* Latar "connectivity graph" untuk halaman setelah login.
   Diadaptasi dari ThreeUI ConstellationField variant connectivity-graph (@designcodeio/threeui, MIT),
   dengan props size 0.35, length 1.5, density 1. */
export function NetworkBg({ active }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d', { alpha: true });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let particles = [];
    let frame;

    class Particle {
      constructor() { this.reset(true); }
      reset(initial = false) {
        this.angle = Math.random() > 0.3 ? Math.PI * 1.25 + Math.random() * Math.PI * 0.5 : Math.PI + Math.random() * Math.PI;
        this.speed = 0.5 + Math.random() * 2.5;
        this.distance = initial ? Math.random() * (height * 1.2) : Math.random() * 50;
        this.maxLength = (20 + Math.random() * 180) * 1.5;
        this.length = 0;
        this.alpha = 0;
      }
      update() {
        this.distance += this.speed;
        this.length = Math.min(this.maxLength, this.distance * 0.8);
        this.alpha = Math.min(1, this.distance / 100) * Math.max(0, 1 - this.distance / (height * 1.2));
        if (this.distance > height * 1.5) this.reset();
      }
      draw(dark) {
        const ox = width / 2;
        const oy = height + 50;
        const sx = ox + Math.cos(this.angle) * this.distance;
        const sy = oy + Math.sin(this.angle) * this.distance;
        const ex = ox + Math.cos(this.angle) * (this.distance + this.length);
        const ey = oy + Math.sin(this.angle) * (this.distance + this.length);
        const r = Math.min(1, this.distance / height);
        const hue = 220 + r * 15;
        const light = dark ? 58 + r * 28 : 15 + r * 35;
        const g = ctx.createLinearGradient(sx, sy, ex, ey);
        g.addColorStop(0, `hsla(${hue},90%,${dark ? Math.max(40, light - 15) : Math.max(5, light - 15)}%,${this.alpha * (dark ? 0.08 : 0.05)})`);
        g.addColorStop(1, `hsla(${hue},90%,${light}%,${this.alpha})`);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = g;
        ctx.lineWidth = (0.5 + r * 2) * 0.35;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, ey, 0.5 + r * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue},100%,${light + 20}%,${this.alpha * 1.5})`;
        ctx.fill();
      }
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * devicePixelRatio;
      canvas.height = height * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      particles = Array.from({ length: innerWidth < 768 ? 150 : 400 }, () => new Particle());
    }

    function tick() {
      const dark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reduced) p.update();
        p.draw(dark);
      }
      if (!reduced) frame = requestAnimationFrame(tick);
    }

    resize();
    tick();
    const onResize = () => { cancelAnimationFrame(frame); resize(); tick(); };
    addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', onResize); };
  }, [active]);

  return (
    <div className="cg-frame" aria-hidden="true">
      {active && <canvas ref={ref} />}
    </div>
  );
}

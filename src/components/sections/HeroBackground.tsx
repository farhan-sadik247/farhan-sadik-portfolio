'use client';

import React, { useEffect, useRef } from 'react';

const AREA_PER_STAR = 8500; // one star per this many square CSS px
const MAX_STARS = 170;
const LINK = 115; // stars closer than this are joined by a line
const ICON_LINK = 165; // skill stars reach a little further, so they anchor the constellations
const ICON_GAP = 18; // px kept clear between a line's end and a skill icon's centre
const PHONE_ICONS = 8; // skill stars shown on narrow screens
const QUIET_FADE = 40; // px over which a skill star dims as it nears [data-star-quiet] text
const FALL_SECONDS = 1.3; // how long a falling star is visible
const FALL_TAIL = 130; // px
const REACH = 190; // the cursor joins itself to stars within this distance

type Star = { x: number; y: number; vx: number; vy: number; r: number; phase: number; accent: boolean; icon: boolean };

/** Skill stars come first in the list, spread over a loose grid so they never start in a clump. */
function createStars(width: number, height: number, iconCount: number): Star[] {
  const cols = Math.max(1, Math.round(Math.sqrt((iconCount * width) / height)));
  const rows = Math.ceil(iconCount / cols);
  const icons = Array.from({ length: iconCount }, (_, i) => ({
    x: (((i % cols) + 0.2 + Math.random() * 0.6) / cols) * width,
    y: ((Math.floor(i / cols) + 0.2 + Math.random() * 0.6) / rows) * height,
    vx: (Math.random() - 0.5) * 9,
    vy: (Math.random() - 0.5) * 9,
    r: 0,
    phase: Math.random() * Math.PI * 2,
    accent: false,
    icon: true,
  }));
  const count = Math.min(MAX_STARS, Math.round((width * height) / AREA_PER_STAR));
  const dots = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 7, // px per second
    vy: (Math.random() - 0.5) * 7,
    r: 0.6 + Math.random() ** 3 * 1.5, // mostly faint stars, a few bright ones
    phase: Math.random() * Math.PI * 2,
    accent: Math.random() < 0.22,
    icon: false,
  }));
  return [...icons, ...dots];
}

/**
 * Hero background: a drifting star field. Neighbouring stars join into faint
 * constellations, and the cursor lights up the ones around it. Some of the stars
 * are skill icons: DOM elements moved along with the canvas, so they stay crisp.
 * Every few seconds a single star falls across the sky.
 * Canvas 2D, paused off-screen, a single still frame for reduced motion.
 */
export function HeroBackground({ icons }: { icons: React.ReactNode[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const iconTotal = icons.length;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let quiet: { left: number; right: number; top: number; bottom: number }[] = [];
    let colors = { star: '', accent: '' };
    let frame = 0;
    let last = 0;
    let visible = true;
    // One falling star at a time; `wait` counts down the quiet seconds before the next.
    const fall = { x: 0, y: 0, vx: 0, vy: 0, age: 0, wait: 2.5 };
    const pointer = { x: 0, y: 0, strength: 0, target: 0 };

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      colors = {
        star: styles.getPropertyValue('--text-secondary').trim(),
        accent: styles.getPropertyValue('--primary').trim(),
      };
    };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Keep the sky stable when only the height shifts a little (mobile address bar).
      if (!stars.length || w !== width || Math.abs(h - height) > 150) {
        stars = createStars(w, h, w < 640 ? Math.min(PHONE_ICONS, iconTotal) : iconTotal);
      }
      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const origin = canvas.getBoundingClientRect();
      quiet = Array.from(document.querySelectorAll('[data-star-quiet]'), (el) => {
        const q = el.getBoundingClientRect();
        return {
          left: q.left - origin.left,
          right: q.right - origin.left,
          top: q.top - origin.top,
          bottom: q.bottom - origin.top,
        };
      });
      // Skill stars left out at this width stay hidden.
      iconRefs.current.forEach((el, i) => {
        if (el && !stars[i]?.icon) el.style.opacity = '0';
      });
    };

    /** 1 in open sky, easing down to 0.25 behind text so the copy stays readable. */
    const clearance = (x: number, y: number) => {
      let nearest = QUIET_FADE;
      for (const q of quiet) {
        const dx = Math.max(q.left - x, 0, x - q.right);
        const dy = Math.max(q.top - y, 0, y - q.bottom);
        nearest = Math.min(nearest, Math.hypot(dx, dy));
      }
      return 0.25 + 0.75 * (nearest / QUIET_FADE);
    };

    const drawFallingStar = (dt: number) => {
      if (fall.wait > 0) {
        fall.wait -= dt;
        if (fall.wait > 0) return;
        const angle = ((28 + Math.random() * 14) * Math.PI) / 180;
        const speed = 380 + Math.random() * 120; // px per second
        fall.x = Math.random() * width * 0.75;
        fall.y = Math.random() * height * 0.3;
        fall.vx = Math.cos(angle) * speed;
        fall.vy = Math.sin(angle) * speed;
        fall.age = 0;
      }
      fall.age += dt;
      const life = fall.age / FALL_SECONDS;
      if (life >= 1) {
        fall.wait = 5 + Math.random() * 5;
        return;
      }
      fall.x += fall.vx * dt;
      fall.y += fall.vy * dt;

      const fade = Math.sin(life * Math.PI); // in, then out
      const speed = Math.hypot(fall.vx, fall.vy);
      const tailX = fall.x - (fall.vx / speed) * FALL_TAIL * fade;
      const tailY = fall.y - (fall.vy / speed) * FALL_TAIL * fade;
      const tail = ctx.createLinearGradient(tailX, tailY, fall.x, fall.y);
      tail.addColorStop(0, `${colors.accent}00`);
      tail.addColorStop(1, colors.star);
      ctx.globalAlpha = fade * 0.85;
      ctx.strokeStyle = tail;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(fall.x, fall.y);
      ctx.stroke();
    };

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      pointer.strength += (pointer.target - pointer.strength) * 0.07;

      for (const s of stars) {
        // Wrap around just outside the edges so stars never pop in.
        s.x = ((s.x + s.vx * dt + 20 + width + 40) % (width + 40)) - 20;
        s.y = ((s.y + s.vy * dt + 20 + height + 40) % (height + 40)) - 20;
      }

      // Joins two points, stopping short of any skill icon at either end.
      const join = (ax: number, ay: number, bx: number, by: number, gapA: number, gapB: number) => {
        const d = Math.hypot(bx - ax, by - ay);
        if (d <= gapA + gapB) return;
        const ux = (bx - ax) / d;
        const uy = (by - ay) / d;
        ctx.beginPath();
        ctx.moveTo(ax + ux * gapA, ay + uy * gapA);
        ctx.lineTo(bx - ux * gapB, by - uy * gapB);
        ctx.stroke();
      };

      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.accent;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        const near = pointer.strength * Math.max(0, 1 - Math.hypot(a.x - pointer.x, a.y - pointer.y) / REACH);
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          const link = a.icon ? ICON_LINK : LINK; // icons come first, so only `a` needs checking
          if (d2 > link * link) continue;
          ctx.globalAlpha = (1 - Math.sqrt(d2) / link) * ((a.icon ? 0.3 : 0.16) + near * 0.5);
          join(a.x, a.y, b.x, b.y, a.icon ? ICON_GAP : 0, b.icon ? ICON_GAP : 0);
        }
        if (near > 0.01) {
          ctx.globalAlpha = near * 0.45;
          join(a.x, a.y, pointer.x, pointer.y, a.icon ? ICON_GAP : 0, 0);
        }
        const el = a.icon ? iconRefs.current[i] : null;
        if (el) {
          const glow = 0.42 + 0.08 * Math.sin(t * 0.9 + a.phase);
          el.style.transform = `translate3d(${a.x.toFixed(2)}px, ${a.y.toFixed(2)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = (Math.min(1, glow + near) * clearance(a.x, a.y)).toFixed(3);
          el.style.color = near > 0.25 ? colors.accent : '';
        }
      }

      for (const s of stars) {
        if (s.icon) continue;
        const twinkle = 0.7 + 0.3 * Math.sin(t * 0.9 + s.phase);
        ctx.fillStyle = s.accent ? colors.accent : colors.star;
        if (s.r > 1.4) {
          ctx.globalAlpha = 0.07 * twinkle;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = (0.3 + s.r * 0.28) * twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) drawFallingStar(dt);
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      draw(now / 1000, dt);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const render = () => {
      if (reduceMotion) draw(0, 0);
      else if (!frame) {
        last = 0;
        frame = requestAnimationFrame(loop);
      }
    };

    readColors();
    resize();
    render();

    const ro = new ResizeObserver(() => {
      resize();
      render();
    });
    ro.observe(canvas);

    // Pause while the hero is scrolled out of view.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) render();
    });
    io.observe(canvas);

    // Re-read colours when the theme switches.
    const mo = new MutationObserver(() => {
      readColors();
      render();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.target = pointer.y >= 0 && pointer.y <= r.height ? 1 : 0;
    };
    const onLeave = () => {
      pointer.target = 0;
    };
    if (finePointer && !reduceMotion) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [iconTotal]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      {/* Soft glows drawn with radial gradients: same look as a large blur() filter,
          but far cheaper to paint on slow devices. */}
      <div className="hero-glow-a absolute left-[-20%] top-[-30vh] w-[60vw] h-[80vh] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_14%,transparent),transparent)]" />
      <div className="hero-glow-b absolute right-[-20%] top-[45vh] w-[60vw] h-[80vh] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--secondary)_16%,transparent),transparent)]" />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full mask-[linear-gradient(#000_75%,transparent)]"
      />
      {icons.map((icon, i) => (
        <span
          key={i}
          ref={(el) => {
            iconRefs.current[i] = el;
          }}
          className="absolute top-0 left-0 flex h-9 w-9 items-center justify-center rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_35%,transparent),transparent)] text-xl text-text-primary opacity-0 transition-[color] duration-300"
        >
          {icon}
        </span>
      ))}
    </div>
  );
}

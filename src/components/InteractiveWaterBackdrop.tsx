import React, { useEffect, useRef } from 'react';

interface InteractiveWaterBackdropProps {
  /** Subtle tint mode: 'light' for light-surface pages, 'hero' for deeper visibility in hero sections */
  intensity?: 'subtle' | 'medium';
}

interface FloatingDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  hue: 'teal' | 'cyan' | 'navy';
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
}

/**
 * Interactive ambient aquatic canvas layer:
 * - Flowing translucent hydrological sine waves
 * - Buoyant drifting water droplets that react gently to pointer movement
 * - Expanding concentric water ripples on pointer click and brisk movement
 * Respects prefers-reduced-motion and uses pointer-events-none so it never blocks UI clicks.
 */
export const InteractiveWaterBackdrop: React.FC<InteractiveWaterBackdropProps> = ({
  intensity = 'medium',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alphaScale = intensity === 'medium' ? 1 : 0.68;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Seed buoyant aquatic droplets across viewport
    const dropletCount = Math.min(34, Math.max(18, Math.floor((width * height) / 48000)));
    const hues: FloatingDroplet['hue'][] = ['teal', 'cyan', 'navy'];
    const droplets: FloatingDroplet[] = Array.from({ length: dropletCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.18 - Math.random() * 0.32,
      radius: 3.5 + Math.random() * 11,
      baseAlpha: (0.065 + Math.random() * 0.085) * alphaScale,
      phase: Math.random() * Math.PI * 2,
      hue: hues[idx % hues.length],
    }));

    const ripples: WaterRipple[] = [];
    const pointer = {
      x: -1000,
      y: -1000,
      active: false,
      lastRippleX: -1000,
      lastRippleY: -1000,
      lastRippleTime: 0,
    };

    const spawnRipple = (x: number, y: number, strong = false) => {
      if (ripples.length > 16) ripples.shift();
      ripples.push({
        x,
        y,
        radius: strong ? 8 : 5,
        maxRadius: strong ? 150 + Math.random() * 50 : 88 + Math.random() * 28,
        alpha: (strong ? 0.32 : 0.17) * alphaScale,
        lineWidth: strong ? 1.8 : 1.15,
      });
      if (strong) {
        ripples.push({
          x,
          y,
          radius: 2,
          maxRadius: 96,
          alpha: 0.22 * alphaScale,
          lineWidth: 1.1,
        });
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      if (!reducedMotion) {
        const now = performance.now();
        const dist = Math.hypot(
          e.clientX - pointer.lastRippleX,
          e.clientY - pointer.lastRippleY
        );
        if (dist > 95 && now - pointer.lastRippleTime > 160) {
          spawnRipple(e.clientX, e.clientY, false);
          pointer.lastRippleX = e.clientX;
          pointer.lastRippleY = e.clientY;
          pointer.lastRippleTime = now;
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      spawnRipple(e.clientX, e.clientY, true);
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    const colorForHue = (hue: FloatingDroplet['hue'], alpha: number) => {
      if (hue === 'teal') return `rgba(13, 148, 136, ${alpha})`;
      if (hue === 'cyan') return `rgba(6, 182, 212, ${alpha})`;
      return `rgba(11, 31, 58, ${alpha * 0.72})`;
    };

    const drawWaves = (t: number) => {
      const waveConfigs = [
        {
          yBase: height * 0.24,
          amp: 22,
          freq: 0.0028,
          speed: 0.00055,
          stroke: `rgba(13, 148, 136, ${0.14 * alphaScale})`,
          fill: `rgba(20, 184, 166, ${0.032 * alphaScale})`,
          width: 1.4,
        },
        {
          yBase: height * 0.56,
          amp: 28,
          freq: 0.0022,
          speed: -0.00042,
          stroke: `rgba(6, 182, 212, ${0.15 * alphaScale})`,
          fill: `rgba(56, 189, 248, ${0.028 * alphaScale})`,
          width: 1.25,
        },
        {
          yBase: height * 0.82,
          amp: 20,
          freq: 0.0033,
          speed: 0.00048,
          stroke: `rgba(15, 118, 110, ${0.11 * alphaScale})`,
          fill: `rgba(13, 148, 136, ${0.026 * alphaScale})`,
          width: 1.15,
        },
      ];

      for (const w of waveConfigs) {
        ctx.beginPath();
        const step = 28;
        for (let x = 0; x <= width + step; x += step) {
          const pointerPull =
            pointer.active
              ? Math.exp(-Math.pow((x - pointer.x) / 220, 2)) *
                Math.sin((pointer.y - w.yBase) * 0.006) *
                12
              : 0;
          const y =
            w.yBase +
            Math.sin(x * w.freq + t * w.speed) * w.amp +
            Math.cos(x * w.freq * 1.65 - t * w.speed * 0.7) * (w.amp * 0.35) +
            pointerPull;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.stroke;
        ctx.lineWidth = w.width;
        ctx.stroke();

        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = w.fill;
        ctx.fill();
      }
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      // Soft ambient cursor caustic halo
      if (pointer.active && !reducedMotion) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          6,
          pointer.x,
          pointer.y,
          170
        );
        grad.addColorStop(0, `rgba(20, 184, 166, ${0.095 * alphaScale})`);
        grad.addColorStop(0.55, `rgba(6, 182, 212, ${0.045 * alphaScale})`);
        grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 170, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Flowing hydrological ribbons
      drawWaves(t);

      // 2. Drifting translucent water droplets & soft connecting currents
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i];

        if (!reducedMotion) {
          d.x += d.vx + Math.sin(t * 0.0007 + d.phase) * 0.16;
          d.y += d.vy;

          // Gentle pointer repulsion so droplets glide around the cursor like water
          if (pointer.active) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.1 && dist < 135) {
              const push = ((135 - dist) / 135) * 0.85;
              d.x += (dx / dist) * push;
              d.y += (dy / dist) * push;
            }
          }

          if (d.y < -d.radius * 2) {
            d.y = height + d.radius * 2;
            d.x = Math.random() * width;
          }
          if (d.x < -d.radius * 2) d.x = width + d.radius * 2;
          if (d.x > width + d.radius * 2) d.x = -d.radius * 2;
        }

        // Outer translucent bubble ring + soft specular dot
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = colorForHue(d.hue, d.baseAlpha);
        ctx.fill();
        ctx.strokeStyle = colorForHue(d.hue, d.baseAlpha * 1.75);
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Tiny crescent highlight inside larger droplets
        if (d.radius > 6) {
          ctx.beginPath();
          ctx.arc(
            d.x - d.radius * 0.3,
            d.y - d.radius * 0.3,
            d.radius * 0.22,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = `rgba(255, 255, 255, ${0.42 * alphaScale})`;
          ctx.fill();
        }
      }

      // 3. Expanding concentric water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 1.65;
        r.alpha *= 0.968;
        if (r.radius >= r.maxRadius || r.alpha < 0.008) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(13, 148, 136, ${r.alpha})`;
        ctx.lineWidth = r.lineWidth;
        ctx.stroke();
      }
    };

    let rafId = 0;
    if (reducedMotion) {
      drawFrame(0);
    } else {
      const loop = (t: number) => {
        drawFrame(t);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none"
    />
  );
};

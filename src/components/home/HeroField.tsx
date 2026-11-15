"use client";

import { useEffect, useRef } from "react";

/**
 * Interactive hero backdrop: a slowly shifting topographic map drawn in gold contour lines.
 * The cursor raises a "hill" that the contours wrap around, and a click/tap sends a ripple
 * through the terrain. Drawn on a 2D canvas with marching squares.
 */

const GOLD = "201,168,76";
const LEVEL_STEP = 0.17; // height between neighbouring contour lines
const LEVEL_MIN = -2.3;
const LEVEL_COUNT = 34;
const HILL_HEIGHT = 1.9; // how far the cursor lifts the terrain
const HILL_RADIUS = 180; // px
const RIPPLE_LIFE = 2.6; // seconds

type Ripple = { x: number; y: number; born: number };

export default function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    // One still frame (no animation loop) for reduced-motion users and on phones / touch
    // devices, where redrawing the map every frame is too heavy for older hardware.
    const reduceMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    let width = 0;
    let height = 0;
    let cell = 18;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);

    // Pointer state — position eases toward the real cursor, strength fades in/out.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0, seen: false };
    let ripples: Ripple[] = [];

    let raf = 0;
    let running = false;
    let visible = true;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Layout size, not the on-screen size — the hero can be scaled by a parent transform.
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = width < 640 ? 14 : 18;
      cols = Math.ceil(width / cell) + 1;
      rows = Math.ceil(height / cell) + 1;
      field = new Float32Array(cols * rows);
      if (!pointer.seen) {
        pointer.x = pointer.tx = width / 2;
        pointer.y = pointer.ty = height * 0.45;
      }
      if (!running) draw(performance.now());
    };

    /** Terrain height at every grid point: layered waves + cursor hill + click ripples. */
    const sample = (t: number, now: number) => {
      const hill = pointer.strength * HILL_HEIGHT;
      const inv2s2 = 1 / (2 * HILL_RADIUS * HILL_RADIUS);
      for (let j = 0; j < rows; j++) {
        const y = j * cell;
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          let h =
            Math.sin(x * 0.0023 + t * 0.11) * Math.cos(y * 0.0029 - t * 0.09) +
            0.62 * Math.sin((x + y) * 0.0017 + t * 0.07) +
            0.42 * Math.sin(x * 0.0047 - y * 0.0039 + t * 0.05);

          if (hill > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            h += hill * Math.exp(-(dx * dx + dy * dy) * inv2s2);
          }

          for (let r = 0; r < ripples.length; r++) {
            const rp = ripples[r];
            const age = (now - rp.born) / 1000;
            const d = Math.hypot(x - rp.x, y - rp.y);
            const front = d - age * 420; // ring expands at 420px/s
            if (front > -220 && front < 220) {
              const fade = 1 - age / RIPPLE_LIFE;
              h += 0.5 * fade * Math.sin(front * 0.03) * Math.exp(-(front * front) / 9000);
            }
          }

          field[j * cols + i] = h;
        }
      }
    };

    /** Trace one contour level through the grid (marching squares) into the current path. */
    const trace = (level: number) => {
      for (let j = 0; j < rows - 1; j++) {
        const y = j * cell;
        const row = j * cols;
        for (let i = 0; i < cols - 1; i++) {
          const a = field[row + i]; // top-left
          const b = field[row + i + 1]; // top-right
          const c = field[row + cols + i + 1]; // bottom-right
          const d = field[row + cols + i]; // bottom-left
          const idx = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
          if (idx === 0 || idx === 15) continue;

          const x = i * cell;
          // Where the contour crosses each cell edge.
          const tx = x + (cell * (level - a)) / (b - a);
          const ry = y + (cell * (level - b)) / (c - b);
          const bx = x + (cell * (level - d)) / (c - d);
          const ly = y + (cell * (level - a)) / (d - a);
          const x1 = x + cell;
          const y1 = y + cell;

          switch (idx) {
            case 1: case 14: ctx.moveTo(x, ly); ctx.lineTo(bx, y1); break;
            case 2: case 13: ctx.moveTo(bx, y1); ctx.lineTo(x1, ry); break;
            case 3: case 12: ctx.moveTo(x, ly); ctx.lineTo(x1, ry); break;
            case 4: case 11: ctx.moveTo(tx, y); ctx.lineTo(x1, ry); break;
            case 6: case 9: ctx.moveTo(tx, y); ctx.lineTo(bx, y1); break;
            case 7: case 8: ctx.moveTo(tx, y); ctx.lineTo(x, ly); break;
            case 5: ctx.moveTo(tx, y); ctx.lineTo(x, ly); ctx.moveTo(bx, y1); ctx.lineTo(x1, ry); break;
            case 10: ctx.moveTo(tx, y); ctx.lineTo(x1, ry); ctx.moveTo(x, ly); ctx.lineTo(bx, y1); break;
          }
        }
      }
    };

    const draw = (now: number) => {
      const t = reduceMotion ? 12 : (now - start) / 1000;

      pointer.x += (pointer.tx - pointer.x) * 0.09;
      pointer.y += (pointer.ty - pointer.y) * 0.09;
      pointer.strength += (pointer.target - pointer.strength) * 0.05;
      ripples = ripples.filter((r) => now - r.born < RIPPLE_LIFE * 1000);

      sample(t, now);
      ctx.clearRect(0, 0, width, height);

      // Lines glow brighter near the cursor and settle to a faint gold further out.
      const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 460);
      glow.addColorStop(0, `rgba(${GOLD},${0.3 + 0.65 * pointer.strength})`);
      glow.addColorStop(0.45, `rgba(${GOLD},${0.3 + 0.25 * pointer.strength})`);
      glow.addColorStop(1, `rgba(${GOLD},0.3)`);
      ctx.strokeStyle = glow;
      ctx.lineWidth = 1;
      ctx.lineJoin = "round";

      for (let l = 0; l < LEVEL_COUNT; l++) {
        // Every fourth line is an "index contour", drawn stronger — as on a real map.
        ctx.globalAlpha = l % 4 === 0 ? 1 : 0.45;
        ctx.beginPath();
        trace(LEVEL_MIN + l * LEVEL_STEP);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const setRunning = (on: boolean) => {
      if (on === running || reduceMotion) return;
      running = on;
      if (on) raf = requestAnimationFrame(loop);
      else cancelAnimationFrame(raf);
    };

    const toLocal = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      // Map from on-screen pixels back to canvas pixels (the hero may be scaled down).
      const k = rect.width > 0 ? width / rect.width : 1;
      const inside = e.clientY > rect.top && e.clientY < rect.bottom && e.clientX > rect.left && e.clientX < rect.right;
      return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k, inside };
    };

    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointer.tx = p.x;
      pointer.ty = p.y;
      pointer.target = p.inside ? 1 : 0;
      if (!pointer.seen) {
        pointer.seen = true;
        pointer.x = p.x;
        pointer.y = p.y;
      }
    };
    const onLeave = () => { pointer.target = 0; };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!p.inside || reduceMotion) return;
      ripples.push({ x: p.x, y: p.y, born: performance.now() });
      if (ripples.length > 4) ripples.shift();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    // Only animate while the hero is actually on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setRunning(visible);
    });
    io.observe(host);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    resize();
    setRunning(visible);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {/* Keeps the headline readable and melts the map into the page below */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 42% at 50% 48%, rgba(10,10,10,0.7) 0%, rgba(10,10,10,0.3) 60%, transparent 100%), linear-gradient(to bottom, rgba(10,10,10,0.4) 0%, transparent 20%, transparent 72%, #0a0a0a 100%)",
        }}
      />
    </div>
  );
}

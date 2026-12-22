"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type Variants } from "motion/react";
import HeroField from "./HeroField";
import useIsMobile from "@/lib/useIsMobile";

const ease = [0.16, 1, 0.3, 1] as const;

// Roughly matches how long PageLoader's intro takes to clear the screen,
// so the hero reveals just as the black overlay finishes splitting away.
const LOAD_DELAY = 1.9;

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { delayChildren: LOAD_DELAY, staggerChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

// MacBook keyboard: each row has a relative height and a list of relative key widths.
// "ud" is the stacked up/down arrow pair.
const KEY_ROWS: { h: number; keys: (number | "ud")[] }[] = [
  { h: 0.58, keys: [1.5, ...Array(12).fill(1), 1] }, // esc, F1–F12, Touch ID
  { h: 1, keys: [...Array(13).fill(1), 1.5] }, // numbers + delete
  { h: 1, keys: [1.5, ...Array(13).fill(1)] }, // tab row
  { h: 1, keys: [1.8, ...Array(11).fill(1), 1.8] }, // caps … return
  { h: 1, keys: [2.35, ...Array(10).fill(1), 2.35] }, // shift row
  { h: 1, keys: [1, 1, 1, 1.25, 5.3, 1.25, 1, 1, "ud", 1] }, // fn ⌃ ⌥ ⌘ space ⌘ ⌥ ← ↑↓ →
];

const KEY_STYLE: React.CSSProperties = {
  borderRadius: 6,
  background: "linear-gradient(180deg, #232325 0%, #151517 100%)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.09), 0 1px 0 rgba(0,0,0,0.6)",
};

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // Portrait screens pull back into a phone instead of a laptop.
  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (orientation: portrait)");
    const update = () => setPortrait(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // The section is taller than the screen; the hero stays pinned while this progress runs 0 → 1.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Phones get the plain hero: no pinned pull-back animation, which is heavy on small or
  // older devices and takes over a lot of thumb-scrolling.
  const lite = useIsMobile();
  const still = !!reduceMotion || lite;
  const endScale = portrait ? 0.7 : 0.5;

  // Function transforms on purpose: range-style opacity transforms get handed to the browser's
  // native scroll timeline, which misbehaves inside this pinned section.
  const ramp = (from: number, to: number) => (p: number) =>
    still ? 0 : Math.min(1, Math.max(0, (p - from) / (to - from)));
  // The motion runs across almost the whole pinned scroll, finishing just before the section
  // releases — so it never stalls on a finished frame, and never leaves while still animating.
  const pullBack = ramp(0, 0.8);

  // Pull back: the full-screen hero shrinks until it's a screen on a device.
  const scale = useTransform(scrollYProgress, (p) => 1 - (1 - endScale) * pullBack(p));
  const lift = useTransform(scrollYProgress, (p) => `${(portrait ? 0 : -10) * pullBack(p)}%`);
  // …and turns slightly in 3D once it's small enough to read as an object.
  const turn = ramp(0.3, 0.96);
  const rotateY = useTransform(scrollYProgress, (p) => (portrait ? -10 : -11) * turn(p));
  const rotateX = useTransform(scrollYProgress, (p) => (portrait ? 4 : 2) * turn(p));
  const radius = useTransform(scrollYProgress, (p) => (portrait ? 44 : 18) * ramp(0, 0.28)(p));
  // The device body fades in around the screen once it has started to shrink.
  const bezelOpacity = useTransform(scrollYProgress, ramp(0.03, 0.2));
  const baseOpacity = useTransform(scrollYProgress, ramp(0.2, 0.55));
  const glowOpacity = useTransform(scrollYProgress, ramp(0.3, 0.85));
  // Scroll indicator fades out quickly, early in the scroll.
  const indicatorOpacity = useTransform(scrollYProgress, (p) => 1 - ramp(0, 0.06)(p));

  const bezel = portrait ? 14 : 20; // px, before scaling

  return (
    <section
      ref={sectionRef}
      // Height comes from CSS so phones get the one-screen hero before any script runs.
      className="relative h-[175svh] lite:h-[100svh]"
      // isolation: the hero's 3D layers stack only among themselves, never over later sections.
      style={{ height: reduceMotion ? "100svh" : undefined, background: "#0a0a0a", isolation: "isolate" }}
    >
      {/* Safari: overflow alone doesn't clip 3D-transformed children of a sticky element, so they
          can paint over the rest of the page after it scrolls away. contain: paint plus its own
          compositing layer keeps every 3D piece inside this box. */}
      <div
        className="sticky top-0 overflow-hidden"
        style={{ height: "100svh", contain: "paint", transform: "translateZ(0)", WebkitTransform: "translateZ(0)" }}
      >
        {/* Soft gold pool of light behind the device */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: glowOpacity,
            background: "radial-gradient(ellipse 55% 45% at 50% 55%, rgba(201,168,76,0.13) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />

        {/* Perspective gets its own plain layer: Safari ignores it on the sticky element and
            flattens the 3D if it's set inside the child's transform instead */}
        <div className="absolute inset-0" style={{ perspective: 2800 }}>
        {/* Everything in here scales together: device body + screen */}
        <motion.div className="absolute inset-0" style={{ scale, y: lift, rotateX, rotateY, transformStyle: "preserve-3d" }}>
          {/* Lid: black glass bezel with an aluminium rim */}
          <motion.div
            className="absolute pointer-events-none"
            style={{
              inset: -bezel,
              opacity: bezelOpacity,
              borderRadius: portrait ? 58 : 34,
              background: "#050506",
              border: portrait ? "2px solid #6f7074" : "3px solid #7b7c80",
              boxShadow: "0 60px 140px rgba(0,0,0,0.7), 0 0 120px rgba(201,168,76,0.08)",
            }}
            aria-hidden="true"
          />

          {/* MacBook deck (landscape only): hinged at the bottom of the lid and folded toward the
              viewer in 3D, so the camera looks down over the keyboard */}
          {!portrait && (
            <motion.div
              className="absolute pointer-events-none"
              style={{
                opacity: baseOpacity,
                top: `calc(100% + ${bezel - 3}px)`,
                left: -bezel,
                right: -bezel,
                height: "72%",
                transformOrigin: "50% 0%",
                rotateX: 71,
                borderRadius: "8px 8px 30px 30px",
                // Space Grey aluminium, darker at the hinge
                background: "linear-gradient(180deg, #2a2a2c 0%, #6c6d71 5%, #8a8b8f 12%, #808185 65%, #6d6e72 100%)",
                border: "1px solid rgba(255,255,255,0.32)",
                boxShadow: "0 9px 0 #47484b, 0 90px 120px rgba(0,0,0,0.8)",
              }}
              aria-hidden="true"
            >
              {/* Speaker grilles either side of the keyboard */}
              {["left", "right"].map((side) => (
                <div
                  key={side}
                  className="absolute"
                  style={{
                    [side]: "2.6%",
                    top: "12%",
                    width: "3.6%",
                    height: "45%",
                    backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.5) 1.1px, transparent 1.6px)",
                    backgroundSize: "6px 6px",
                  }}
                />
              ))}

              {/* Keyboard well */}
              <div
                className="absolute flex flex-col"
                style={{
                  top: "9%",
                  left: "8%",
                  right: "8%",
                  height: "51%",
                  gap: 6,
                  padding: 8,
                  borderRadius: 12,
                  background: "#09090a",
                  boxShadow: "inset 0 2px 5px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.18)",
                }}
              >
                {KEY_ROWS.map((row, r) => (
                  <div key={r} className="flex" style={{ gap: 6, flex: row.h }}>
                    {row.keys.map((w, k) =>
                      w === "ud" ? (
                        <span key={k} className="flex flex-col h-full" style={{ flex: 1, gap: 2 }}>
                          <span className="block flex-1" style={{ ...KEY_STYLE, borderRadius: 4 }} />
                          <span className="block flex-1" style={{ ...KEY_STYLE, borderRadius: 4 }} />
                        </span>
                      ) : (
                        <span key={k} className="block h-full" style={{ ...KEY_STYLE, flex: w }} />
                      )
                    )}
                  </div>
                ))}
              </div>

              {/* Trackpad */}
              <div
                className="absolute left-1/2 -translate-x-1/2"
                style={{
                  top: "64%",
                  width: "38%",
                  height: "31%",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(0,0,0,0.28)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)",
                }}
              />

              {/* Lid-opening scoop on the front edge */}
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-0"
                style={{ width: "15%", height: 9, borderRadius: "12px 12px 0 0", background: "rgba(0,0,0,0.3)" }}
              />
            </motion.div>
          )}

          {/* The screen: the hero itself */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
            style={{ borderRadius: radius, background: "#0a0a0a", z: 1 }}
          >
      {/* Interactive contour-map backdrop */}
      <HeroField />

      {/* Hero content */}
      <motion.div
        className="relative z-10 text-center px-6 max-w-6xl mx-auto w-full"
      >
        {/* Load-in wrapper: staggered fade + slide up */}
        <motion.div data-still variants={staggerContainer} initial="hidden" animate="show">
          <motion.p data-still
            variants={item}
            className="text-[11px] font-bold tracking-[0.35em] uppercase mb-4"
            style={{ color: "#c9a84c" }}
          >
            Web Design &amp; AI Automations
          </motion.p>

          <motion.h1 data-still
            variants={item}
            className="font-black text-white leading-none mb-4"
            style={{
              fontFamily: "var(--font-geist-sans), sans-serif",
              fontSize: "clamp(32px, 5vw, 72px)",
              letterSpacing: "-0.03em",
            }}
          >
            We build websites
            <br />
            that grow your
            <br />
            <span style={{ color: "#c9a84c" }}>business.</span>
          </motion.h1>

          <motion.p data-still
            variants={item}
            className="text-sm md:text-base max-w-xl mx-auto mb-6 leading-relaxed"
            style={{ color: "#a0a0a0" }}
          >
            Premium websites and AI automations for local businesses
            ready to dominate their area.
          </motion.p>

          <motion.div data-still variants={item} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#work"
              onClick={(e) => { e.preventDefault(); document.querySelector("#work")?.scrollIntoView({ behavior: "smooth" }); }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 font-bold text-[13px] tracking-widest uppercase transition-all duration-200 hover:opacity-90"
              style={{ background: "#c9a84c", color: "#0a0a0a" }}
            >
              See Our Work
            </a>
            <a
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 font-bold text-[13px] tracking-widest uppercase border border-white/30 text-white hover:border-white transition-all duration-200"
            >
              Book a Free Call
            </a>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator: outer handles the load-in fade, inner handles the scroll-out fade */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease, delay: LOAD_DELAY + 0.5 }}
      >
        <motion.div className="flex flex-col items-center gap-2" style={{ opacity: indicatorOpacity }}>
          <span className="text-[10px] tracking-[0.3em] uppercase text-white/30">Scroll</span>
          <div className="w-px h-10 overflow-hidden">
            <div
              className="w-full bg-[#c9a84c]"
              style={{
                height: "100%",
                animation: "scrollPulse 1.5s ease-in-out infinite",
              }}
            />
          </div>
        </motion.div>
      </motion.div>
          </motion.div>

          {/* Camera notch */}
          {!portrait && (
            <motion.div
              className="absolute left-1/2 top-0 -translate-x-1/2 pointer-events-none flex items-center justify-center"
              style={{ opacity: bezelOpacity, z: 2, width: 168, height: 26, borderRadius: "0 0 12px 12px", background: "#050506" }}
              aria-hidden="true"
            >
              <span className="block rounded-full" style={{ width: 7, height: 7, background: "#16171a", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)" }} />
            </motion.div>
          )}
        </motion.div>
        </div>
      </div>
    </section>
  );
}

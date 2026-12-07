"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import useIsMobile from "@/lib/useIsMobile";

const ease = [0.16, 1, 0.3, 1] as const;

function BrowserShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="overflow-hidden"
      style={{
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.4)",
      }}
    >
      <div style={{ height: 500, overflow: "hidden" }}>{children}</div>
    </div>
  );
}

// Phone preview: the demo renders at a real phone width, then scales down into the frame.
const PHONE_VIEW_W = 390;
const PHONE_VIEW_H = 844;
const PHONE_SCREEN_W = 236;
const PHONE_SCALE = PHONE_SCREEN_W / PHONE_VIEW_W;
const PHONE_SCREEN_H = Math.round(PHONE_VIEW_H * PHONE_SCALE);

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative mx-auto"
      style={{
        width: PHONE_SCREEN_W + 20,
        padding: 10,
        borderRadius: 46,
        background: "linear-gradient(160deg, #2b2b2e 0%, #121214 45%, #1c1c1f 100%)",
        boxShadow:
          "inset 0 0 0 1.5px rgba(255,255,255,0.14), 0 0 0 1px rgba(0,0,0,0.6), 0 40px 80px -20px rgba(0,0,0,0.9), 0 0 90px rgba(201,168,76,0.12)",
      }}
    >
      {/* Side buttons */}
      <span className="absolute -left-[2px] top-[96px] w-[3px] h-7 rounded-l" style={{ background: "#2a2a2d" }} aria-hidden="true" />
      <span className="absolute -left-[2px] top-[136px] w-[3px] h-11 rounded-l" style={{ background: "#2a2a2d" }} aria-hidden="true" />
      <span className="absolute -right-[2px] top-[120px] w-[3px] h-14 rounded-r" style={{ background: "#2a2a2d" }} aria-hidden="true" />

      <div className="relative overflow-hidden" style={{ height: PHONE_SCREEN_H, borderRadius: 36, background: "#0f0f0f" }}>
        {children}
        {/* Dynamic island */}
        <span
          className="absolute left-1/2 -translate-x-1/2 top-[9px] block rounded-full pointer-events-none"
          style={{ width: 68, height: 20, background: "#000" }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

const CARD_W = 720;
const IFRAME_SCALE = CARD_W / 1280;
const IFRAME_H = Math.round(500 / IFRAME_SCALE);
const HALF = CARD_W / 2;
const GAP = 10;

const sites = [
  {
    url: "cartwrightplumbing.co.uk",
    business: "Cartwright Plumbing & Heating",
    industry: "Emergency Plumber · Burton-on-Trent",
    iframe: "/demo/plumbing",
  },
  {
    url: "hallmarkroofing.co.uk",
    business: "Hallmark Roofing & Restoration",
    industry: "Roofing Contractor · South Derbyshire",
    iframe: "/demo/roofing",
  },
  {
    url: "bladeandcrown.co.uk",
    business: "Blade & Crown Barbershop",
    industry: "Barber · Derby City Centre",
    iframe: "/demo/barber",
  },
];

function cardStyle(pos: number): React.CSSProperties {
  const tr = "transform 0.9s cubic-bezier(0.4,0,0.2,1), opacity 0.9s ease";
  if (pos === 0) return { transform: "translateX(-50%) scale(1)", opacity: 1, zIndex: 10, transition: tr };
  if (pos === 1) return { transform: `translateX(calc(${HALF + GAP}px)) rotateY(-22deg) scale(0.92)`, opacity: 0.6, zIndex: 5, transition: tr };
  return { transform: `translateX(calc(-${HALF + CARD_W + GAP}px)) rotateY(22deg) scale(0.92)`, opacity: 0.6, zIndex: 5, transition: tr };
}


export default function WorkSection() {
  const [active, setActive] = useState(0);
  const [scale, setScale] = useState(1);
  // Which layout is on screen. Unknown until mounted, so no preview loads before we know:
  // phones would otherwise start fetching the desktop previews they never show.
  const [layout, setLayout] = useState<"unknown" | "phone" | "desktop">("unknown");
  const stageRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  const reduceMotion = prefersReduced || lite;

  // The stage grows into place as it scrolls up into view.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "start 0.3"] });
  const stageScale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [0.84, 1]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.7], reduceMotion ? [1, 1] : [0.25, 1]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setLayout(mq.matches ? "phone" : "desktop");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Desktop rotates on its own. Phones change only when asked: each change loads a new site.
  useEffect(() => {
    if (layout !== "desktop") return;
    const t = setInterval(() => setActive(a => (a + 1) % sites.length), 10000);
    return () => clearInterval(t);
  }, [layout]);

  useEffect(() => {
    const update = () => setScale(Math.min(1, window.innerWidth / 1000));
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  const go = (step: number) => setActive(a => (a + step + sites.length) % sites.length);

  return (
    <section
      id="work"
      className="pt-16 md:pt-20 pb-16 md:pb-20 overflow-hidden"
      style={{ background: "#0a0a0a" }}
    >
      {/* ── Phones: the demo, live, in a phone ── */}
      <div className="md:hidden px-6">
        <p className="text-center text-[10px] font-black tracking-[0.4em] uppercase mb-8" style={{ color: "#c9a84c" }}>
          Recent work
        </p>

        <div
          className="relative"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {/* Soft pool of gold light behind the phone */}
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[70%] pointer-events-none"
            style={{ background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(201,168,76,0.16) 0%, transparent 70%)" }}
            aria-hidden="true"
          />
          <PhoneFrame>
            {layout === "phone" && (
              <iframe
                key={sites[active].iframe}
                src={sites[active].iframe}
                title={sites[active].business}
                scrolling="no"
                loading="lazy"
                tabIndex={-1}
                style={{
                  width: PHONE_VIEW_W,
                  height: PHONE_VIEW_H,
                  transform: `scale(${PHONE_SCALE})`,
                  transformOrigin: "top left",
                  border: "none",
                  pointerEvents: "none",
                  display: "block",
                }}
              />
            )}
          </PhoneFrame>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous project"
            className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-full border active:bg-white/10"
            style={{ borderColor: "rgba(255,255,255,0.14)" }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>

          <div className="min-w-0 text-center">
            <p className="font-black text-white text-[15px] leading-tight" style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "-0.02em" }}>
              {sites[active].business}
            </p>
            <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>{sites[active].industry}</p>
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next project"
            className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-full border active:bg-white/10"
            style={{ borderColor: "rgba(255,255,255,0.14)" }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>

        <div className="mt-2 flex items-center justify-center">
          {sites.map((site, i) => (
            <button key={i} onClick={() => setActive(i)} aria-label={`Show ${site.business}`} className="px-1 py-3">
              <span
                className="block h-1.5 rounded-full transition-[width,background-color] duration-300"
                style={{ width: active === i ? 24 : 6, background: active === i ? "#c9a84c" : "rgba(255,255,255,0.18)" }}
              />
            </button>
          ))}
        </div>

        <a
          href={sites[active].iframe}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 mx-auto flex w-fit items-center gap-2 text-[11px] font-black tracking-[0.18em] uppercase"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          Open the live demo
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>

      {/* ── Desktop: carousel stage ── */}
      <div className="hidden md:block">
      <motion.div
        ref={stageRef}
        style={{
          height: Math.round(542 * scale),
          position: "relative",
          overflow: "hidden",
          scale: stageScale,
          opacity: stageOpacity,
          transformOrigin: "50% 100%",
        }}
      >
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top center", height: 542 }}>
          <div className="relative h-[542px]" style={{ perspective: "1400px", perspectiveOrigin: "50% 45%" }}>
            {sites.map((site, i) => {
              const pos = ((i - active) % 3 + 3) % 3;
              return (
                <div key={site.url} className="absolute top-0 left-1/2 cursor-pointer" style={{ width: CARD_W, ...cardStyle(pos) }} onClick={() => pos !== 0 && setActive(i)}>
                  <BrowserShell>
                    {/* Touch screens (tablets) load only the front card: three live sites at once is a lot */}
                    {layout !== "desktop" || (lite && pos !== 0) ? (
                      <div style={{ height: 500, background: "#0f0f0f" }} />
                    ) : (
                    <iframe src={site.iframe} title={site.business} scrolling="no" loading="lazy"
                      style={{ width: 1280, height: IFRAME_H, transform: `scale(${IFRAME_SCALE})`, transformOrigin: "top left", border: "none", pointerEvents: "none", display: "block" }} />
                    )}
                  </BrowserShell>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Active label */}
      <motion.div
        key={active}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center mt-6 px-6"
      >
        <p className="font-black text-white text-sm" style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>
          {sites[active].business}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{sites[active].industry}</p>
      </motion.div>

      {/* Progress dots */}
      <div className="flex items-center justify-center mt-1">
        {sites.map((site, i) => (
          <button key={i} onClick={() => setActive(i)} aria-label={`Show ${site.business}`} className="px-1 py-3.5">
            <span
              className="block h-1.5 rounded-full transition-all duration-300"
              style={{
                width: active === i ? 24 : 6,
                background: active === i ? "#c9a84c" : "rgba(255,255,255,0.15)",
              }}
            />
          </button>
        ))}
      </div>
      </div>

      {/* CTA */}
      <motion.div data-still
        className="mt-10 md:mt-8 text-center px-6"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease }}
      >
        <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>
          Want to see what I&apos;d build for{" "}
          <span className="text-white font-semibold">your</span> business?{" "}
          <a href="/contact" className="font-black hover:opacity-80 transition-opacity whitespace-nowrap" style={{ color: "#c9a84c" }}>
            Get a free demo.
          </a>
        </p>
      </motion.div>
    </section>
  );
}

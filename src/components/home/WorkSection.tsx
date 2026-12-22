"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";
import useIsMobile from "@/lib/useIsMobile";

const ease = [0.16, 1, 0.3, 1] as const;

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

// Desktop previews render at a real laptop size, then scale to fit the frame.
const DESK_W = 1280;
const SLIDE_MS = 7000;

type Site = { url: string; business: string; industry: string; iframe: string; live?: string };

const sites: Site[] = [
  {
    url: "arnoldlockhartelectrical.co.uk",
    business: "Arnold Lockhart Electrical",
    industry: "Electrical Contractor · Burton-on-Trent",
    iframe: "https://www.arnoldlockhartelectrical.co.uk",
    live: "https://www.arnoldlockhartelectrical.co.uk",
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

const CARD_W = 720;
const CARD_H = 450;
const IFRAME_SCALE = CARD_W / DESK_W;
const IFRAME_H = Math.round(CARD_H / IFRAME_SCALE);
const HALF = CARD_W / 2;
const GAP = 16;

// 0 centre, 1 right, 2 left.
const posOf = (i: number, active: number) => (((i - active) % 3) + 3) % 3;

function cardStyle(pos: number, wrapped: boolean, odd: boolean): React.CSSProperties {
  const ease = "cubic-bezier(0.65, 0, 0.2, 1)";
  const transition = `transform 1.15s ${ease}, opacity 1.15s ${ease}, filter 1.15s ${ease}`;
  const base =
    pos === 0
      ? { transform: "translateX(-50%) translateZ(0) rotateY(0deg) scale(1)", opacity: 1, filter: "none", zIndex: 10 }
      : pos === 1
        ? { transform: `translateX(${HALF + GAP}px) translateZ(-60px) rotateY(-18deg) scale(0.9)`, opacity: 0.5, filter: "brightness(0.7)", zIndex: 5 }
        : { transform: `translateX(-${HALF + CARD_W + GAP}px) translateZ(-60px) rotateY(18deg) scale(0.9)`, opacity: 0.5, filter: "brightness(0.7)", zIndex: 5 };
  // A card wrapping from one side to the other would otherwise fly across behind the
  // centre card: it jumps instead and fades back in where it lands.
  return wrapped
    ? { ...base, transition: "none", animation: `${odd ? "workFadeA" : "workFadeB"} 0.8s cubic-bezier(0.16,1,0.3,1) 0.55s both` }
    : { ...base, transition };
}

function DesktopCarousel({ active, setActive, lite }: { active: number; setActive: (i: number) => void; lite: boolean }) {
  // Remember the previous active card, to spot the one that wraps round.
  const [step, setStep] = useState({ cur: active, prev: active, n: 0 });
  if (step.cur !== active) setStep({ cur: active, prev: step.cur, n: step.n + 1 });

  return (
    <div className="relative h-[490px]" style={{ perspective: "1600px", perspectiveOrigin: "50% 40%" }}>
      {sites.map((site, i) => {
        const pos = posOf(i, active);
        const before = posOf(i, step.prev);
        const wrapped = step.n > 0 && Math.abs(pos - before) === 1 && pos !== 0 && before !== 0;
        return (
          <div
            key={site.url}
            className={`absolute top-0 left-1/2 ${pos === 0 ? "" : "cursor-pointer"}`}
            style={{ width: CARD_W, transformStyle: "preserve-3d", willChange: "transform", ...cardStyle(pos, wrapped, step.n % 2 === 1) }}
            onClick={() => pos !== 0 && setActive(i)}
          >
            <div
              className="relative overflow-hidden rounded-xl"
              style={{
                height: CARD_H,
                background: "#0f0f0f",
                boxShadow:
                  pos === 0
                    ? "0 0 0 1px rgba(255,255,255,0.1), 0 50px 100px -30px rgba(0,0,0,0.95), 0 0 80px -20px rgba(201,168,76,0.18)"
                    : "0 0 0 1px rgba(255,255,255,0.06), 0 30px 60px -30px rgba(0,0,0,0.9)",
                transition: "box-shadow 1.15s ease",
              }}
            >
              {/* Touch screens (tablets) load only the front card: three live sites at once is a lot */}
              {!(lite && pos !== 0) && (
                <iframe
                  src={site.iframe}
                  title={site.business}
                  scrolling="no"
                  loading="lazy"
                  tabIndex={-1}
                  style={{ width: DESK_W, height: IFRAME_H, transform: `scale(${IFRAME_SCALE})`, transformOrigin: "top left", border: "none", pointerEvents: "none", display: "block" }}
                />
              )}
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function WorkSection() {
  const [active, setActive] = useState(0);
  // Which layout is on screen. Unknown until mounted, so no preview loads before we know:
  // phones would otherwise start fetching the desktop previews they never show.
  const [layout, setLayout] = useState<"unknown" | "phone" | "desktop">("unknown");
  const stageRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  const reduceMotion = prefersReduced || lite;

  // Scroll-linked: the carousel tilts up and grows in as it arrives, settles flat in
  // the middle of the screen, then eases back as it leaves. A spring smooths it out.
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const still = (v: number) => [v, v, v, v];
  const stageScale = useTransform(smooth, [0, 0.4, 0.6, 1], reduceMotion ? still(1) : [0.86, 1, 1, 0.94]);
  const stageOpacity = useTransform(smooth, [0, 0.3, 0.7, 1], reduceMotion ? still(1) : [0, 1, 1, 0.3]);
  const stageTilt = useTransform(smooth, [0, 0.4, 0.6, 1], reduceMotion ? still(0) : [14, 0, 0, -6]);
  const stageY = useTransform(smooth, [0, 0.4, 0.6, 1], reduceMotion ? still(0) : [60, 0, 0, -40]);

  // Shrinks the carousel to fit narrower windows.
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const update = () => setFit(Math.min(1, window.innerWidth / 1000));
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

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
    const t = setInterval(() => setActive((a) => (a + 1) % sites.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [layout, active]);

  const go = (step: number) => setActive(a => (a + step + sites.length) % sites.length);

  return (
    <section
      id="work"
      className="relative pt-16 md:pt-20 pb-16 md:pb-20 overflow-hidden"
      // Safari: keep the carousel's 3D layers clipped to and stacked within this section.
      style={{ background: "#0a0a0a", isolation: "isolate", contain: "paint" }}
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
            {sites[active].live && (
              <a
                href={sites[active].live}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: "#c9a84c" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#c9a84c]" />
                Visit live site ↗
              </a>
            )}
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

      </div>

      {/* ── Desktop: 3D carousel ── */}
      <div className="hidden md:block">
        <motion.div
          ref={stageRef}
          style={{
            scale: stageScale,
            opacity: stageOpacity,
            rotateX: stageTilt,
            y: stageY,
            transformPerspective: 1600,
            transformOrigin: "50% 50%",
          }}
        >
          <div style={{ height: Math.round(490 * fit) }}>
            <div style={{ transform: `scale(${fit})`, transformOrigin: "top center", height: 490 }}>
              {layout === "desktop" ? <DesktopCarousel active={active} setActive={setActive} lite={lite} /> : <div style={{ height: 490 }} />}
            </div>
          </div>
        </motion.div>

        {/* Active label */}
        <div className="relative mt-8 h-[68px] px-6 text-center">
          {sites.map((site, i) => (
            <div
              key={site.url}
              className="absolute inset-x-0 top-0"
              style={{
                opacity: i === active ? 1 : 0,
                transform: i === active ? "translateY(0)" : "translateY(8px)",
                transition: "opacity 0.7s cubic-bezier(0.16,1,0.3,1) 0.25s, transform 0.7s cubic-bezier(0.16,1,0.3,1) 0.25s",
                pointerEvents: i === active ? "auto" : "none",
              }}
              aria-hidden={i !== active}
            >
              <p className="text-[15px] font-bold text-white" style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "-0.01em" }}>
                {site.business}
              </p>
              <p className="mt-1 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{site.industry}</p>
              {site.live && (
                <a
                  href={site.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/live mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: "#c9a84c" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#c9a84c]" />
                  Visit live site
                  <span className="transition-transform duration-300 group-hover/live:-translate-y-px group-hover/live:translate-x-px">↗</span>
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Progress dots */}
        <div className="mt-2 flex items-center justify-center">
          {sites.map((site, i) => (
            <button key={i} onClick={() => setActive(i)} aria-label={`Show ${site.business}`} className="px-1 py-3.5">
              <span
                className="block h-1.5 rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ width: active === i ? 24 : 6, background: active === i ? "#c9a84c" : "rgba(255,255,255,0.15)" }}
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

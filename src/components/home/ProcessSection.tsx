"use client";

import { useState, useRef, useEffect } from "react";
import { PACKAGES, gbp } from "@/lib/pricing";
import {
  motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import useIsMobile from "@/lib/useIsMobile";

const ease = [0.16, 1, 0.3, 1] as const;

const blurUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

// Step photos from Pexels (free to use). Served at the size the screen needs: sharp on retina, light on phones.
const photoUrl = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const photo = (id: number) => photoUrl(id, 1400);
const photoSet = (id: number) => [800, 1200, 1600, 2000].map((w) => `${photoUrl(id, w)} ${w}w`).join(", ");

const steps = [
  {
    n: "01",
    title: "Discovery",
    description: "I research your business and identify exactly what's holding you back — before we've even spoken.",
    tag: "Free",
    img: photo(4238517),
    srcSet: photoSet(4238517),
    pos: "center 12%",
    category: "Research & Planning",
    longDesc: "Before I write a single line of code, I spend time getting to know your business, your competitors, and your customers. This means I'm building something that actually works for your market.",
    details: [
      { title: "Competitor analysis", body: "I look at what other businesses in your area are doing online — what's working, what's missing, and where the gap is for you." },
      { title: "Customer research", body: "I identify what your customers are searching for and what language they use, so your site speaks directly to them." },
      { title: "Current site audit", body: "If you have an existing website, I'll identify exactly why it's not converting and what needs to change." },
      { title: "No meetings needed", body: "This all happens before our first conversation. When we do speak, I'll already know your business." },
    ],
  },
  {
    n: "02",
    title: "Free Demo",
    description: "I build a working demo of your new website at no cost — you see it before anything is agreed or paid.",
    tag: "No obligation",
    img: photo(9333180),
    srcSet: photoSet(9333180),
    pos: "center 45%",
    category: "Design & Build",
    longDesc: "You get to see a fully working website before you spend a single penny. Not a mockup or a wireframe — an actual, live site you can click around. If you don't love it, you walk away with no invoice and no awkward conversation.",
    details: [
      { title: "Fully working site", body: "The demo is a real website — not a PDF or a Figma file. You can see it on your phone and your laptop." },
      { title: "Custom to your business", body: "Your branding, your services, your photos. Nothing generic." },
      { title: "Website demos in 48 hours", body: "Most website demos are ready within two days of our first conversation." },
      { title: "Zero commitment", body: "If it's not right for you, say so. No invoice, no follow-up sales calls." },
    ],
  },
  {
    n: "03",
    title: "Review Together",
    description: "We meet in person or on a call. I walk you through the demo and make any changes you want.",
    tag: "In person or video",
    img: photo(37880101),
    srcSet: photoSet(37880101),
    category: "Collaboration",
    longDesc: "Once the demo is ready, we sit down together — in person if you're local, or on a video call. I walk you through every page, explain the decisions I made, and we work through any changes you want. No rush.",
    details: [
      { title: "In person or video call", body: "I'll meet you at your business, a coffee shop, or jump on a Teams or Zoom call — whatever suits you." },
      { title: "Changes built in", body: "Want to move a button? Change the colours? Rewrite the copy? We go through it together. How many rounds of changes you get depends on your package." },
      { title: "Plain English", body: "I'll explain every decision in plain English — no jargon, no tech speak." },
      { title: "You stay in control", body: "It's your website. I build to your brief, not mine." },
    ],
  },
  {
    n: "04",
    title: "Build & Launch",
    description: "You approve it and I build the full site, set up hosting, domain and go live — fully handled.",
    tag: "Fully managed",
    img: photo(6424584),
    srcSet: photoSet(6424584),
    category: "Development & Launch",
    longDesc: "Once you're happy with the demo, I build out the full site, set up your hosting and domain, connect your email, and take it live. Everything is handled — you don't need to deal with any of the technical side.",
    details: [
      { title: "Hosting & domain setup", body: "I handle everything — domain registration, hosting, SSL certificate, email setup. You just sign off." },
      { title: "Mobile-first build", body: "Every site is built to look and work perfectly on phones, tablets and desktops." },
      { title: "Fast load times", body: "Sites are optimised for speed — because slow websites lose customers before they've even read a word." },
      { title: "Go-live date agreed", body: "We agree a go-live date before we start, so you know when to expect it." },
    ],
  },
  {
    n: "05",
    title: "Ongoing Support",
    description: "Hosting and small changes on a rolling monthly plan. You focus on the business, I handle the tech.",
    tag: `From ${gbp(PACKAGES.small.monthly)}/month`,
    img: photo(1100447),
    srcSet: photoSet(1100447),
    category: "Maintenance & Growth",
    longDesc: "Your website isn't a one-off job — it needs to stay online and up to date. Every package comes with a monthly plan that covers hosting, and from Medium up, small changes too.",
    details: [
      { title: "Hosting on every plan", body: "Your site stays online without you having to think about it." },
      { title: "Small changes", body: "Medium and Premium include small monthly changes. Business System includes up to 2 hours of small changes a month." },
      { title: "Support on Premium and Business System", body: "Premium and Business System plans also cover support, fixes and security updates." },
      { title: "30 days' notice", body: "Monthly plans are rolling, with no long contract. You own your website, content and data. On Premium and Business System, the admin or business system software is ours and licensed to you while your monthly plan is paid." },
    ],
  },
];

type Step = typeof steps[number];

const pad = (n: number) => String(n).padStart(2, "0");

/** One step on the timeline: reveals as it arrives, and reports when it crosses the middle of the screen. */
function StepRow({
  step,
  index,
  isCurrent,
  isReached,
  onCurrent,
  onOpen,
}: {
  step: Step;
  index: number;
  isCurrent: boolean;
  isReached: boolean;
  onCurrent: (i: number) => void;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  const reduceMotion = prefersReduced || lite;
  // Phones show the whole timeline as finished, rather than tracking the scroll.
  const reached = lite || isReached;
  const current = !lite && isCurrent;

  // "Current" = the step sitting across the vertical centre of the viewport.
  const atCentre = useInView(ref, { margin: "-50% 0px -50% 0px" });
  useEffect(() => {
    if (atCentre) onCurrent(index);
  }, [atCentre, index, onCurrent]);

  // The photo drifts inside its frame as the step travels through the viewport.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-8%", "8%"]);

  const viewport = { once: true, margin: "-15% 0px -15% 0px" } as const;

  return (
    <div ref={ref} data-step={index} className="relative pl-9 md:pl-16 pb-16 md:pb-28 last:pb-2">
      {/* Timeline dot */}
      <span
        className="absolute left-0 top-[5px] block w-[9px] h-[9px] rounded-full transition-all duration-500"
        style={{
          background: reached ? "#c9a84c" : "#0a0a0a",
          border: `1px solid ${reached ? "#c9a84c" : "rgba(255,255,255,0.25)"}`,
          boxShadow: current ? "0 0 0 5px rgba(201,168,76,0.14), 0 0 18px rgba(201,168,76,0.5)" : "none",
        }}
      />

      <motion.div data-still animate={{ opacity: isCurrent || lite ? 1 : 0.38 }} transition={{ duration: 0.6, ease }}>
        {/* Number + tag */}
        <motion.div data-still
          className="flex items-center gap-4 mb-4"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.6, ease }}
        >
          <span className="text-[11px] font-bold tracking-[0.3em]" style={{ color: "#c9a84c" }}>
            {step.n}
          </span>
          <span
            className="text-[9px] font-bold tracking-[0.2em] uppercase px-2.5 py-1"
            style={{ background: "rgba(201,168,76,0.1)", color: "#c9a84c", border: "1px solid rgba(201,168,76,0.28)" }}
          >
            {step.tag}
          </span>
        </motion.div>

        {/* Title rises out from behind a mask */}
        <h3
          className="font-semibold text-white overflow-hidden"
          style={{
            fontFamily: "var(--font-geist-sans), sans-serif",
            fontSize: "clamp(28px, 3.6vw, 52px)",
            letterSpacing: "-0.045em",
            lineHeight: 1.05,
            paddingBottom: "0.12em",
          }}
        >
          <motion.span data-still
            className="block"
            initial={prefersReduced ? { opacity: 0 } : { y: "110%" }}
            whileInView={prefersReduced ? { opacity: 1 } : { y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.9, ease }}
          >
            {step.title}
          </motion.span>
        </h3>

        <motion.p data-still
          className="mt-3 text-[15px] md:text-base leading-relaxed max-w-lg"
          style={{ color: "rgba(255,255,255,0.55)" }}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.7, ease, delay: 0.12 }}
        >
          {step.description}
        </motion.p>

        {/* Photo: wipes open from the top, with the image drifting inside */}
        <motion.button data-still
          type="button"
          onClick={onOpen}
          aria-label={`${step.title} — see what's included`}
          className="group relative block w-full mt-7 overflow-hidden text-left"
          style={{ aspectRatio: "16 / 9", border: "1px solid rgba(255,255,255,0.08)" }}
          initial={prefersReduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
          // Always clear both: the starting state is chosen before we know if this is a phone.
          whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={viewport}
          transition={lite ? { duration: 0.7, ease } : { duration: 1.1, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
        >
          <motion.img
            src={step.img}
            srcSet={step.srcSet}
            sizes="(min-width: 1024px) 45vw, 100vw"
            alt=""
            loading="lazy"
            className="absolute left-0 w-full object-cover transition-[filter] duration-700 group-hover:brightness-110"
            style={{ top: "-10%", height: "120%", y: lite ? 0 : imgY, objectPosition: step.pos }}
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.15) 55%, rgba(10,10,10,0.05) 100%)" }}
          />
          <div className="absolute left-5 right-5 bottom-4 flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold tracking-[0.25em] uppercase" style={{ color: "rgba(255,255,255,0.6)" }}>
              {step.category}
            </span>
            <span className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] uppercase text-white">
              <span className="hidden sm:inline">What&apos;s included</span>
              <span
                className="flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 group-hover:bg-[#c9a84c] group-hover:rotate-45"
                style={{ background: "rgba(255,255,255,0.14)", backdropFilter: "blur(8px)" }}
              >
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M2 10L10 2M10 2H4M10 2V8" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </span>
          </div>
        </motion.button>
      </motion.div>
    </div>
  );
}

export default function ProcessSection() {
  // `active` = step whose details pop-up is open; `current` = step the scroll is on.
  const [active, setActive] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Gold line draws down the timeline in step with the scroll.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.5", "end 0.5"] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

  const jumpTo = (i: number) =>
    document.querySelector(`[data-step="${i}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <section
      id="process"
      className="py-20 md:py-36"
      style={{ background: "#0a0a0a", borderTop: "1px solid rgba(255,255,255,0.06)", overflowX: "clip" }}
    >
      <div className="px-6 max-w-7xl mx-auto md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 lg:gap-24">
        {/* Left: heading + live step counter, pinned while the steps scroll past */}
        <div className="md:sticky md:top-28 md:self-start mb-14 md:mb-0">
          <motion.div data-still
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
          >
            <motion.p data-still variants={blurUp} className="text-[11px] font-black tracking-[0.4em] uppercase mb-3" style={{ color: "#c9a84c" }}>
              The Process
            </motion.p>
            <motion.h2 data-still
              variants={blurUp}
              className="font-black text-white leading-none"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(32px, 5vw, 64px)", letterSpacing: "-0.04em" }}
            >
              How it works
            </motion.h2>
            <motion.p data-still variants={blurUp} className="mt-5 text-sm md:text-base max-w-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>
              From first contact to a live website — handled end to end, no tech knowledge required.
            </motion.p>
          </motion.div>

          <div className="hidden md:block mt-14">
            {/* Counter: digits roll as the current step changes */}
            <div className="flex items-baseline gap-3" aria-hidden="true">
              <span
                className="relative block overflow-hidden font-semibold"
                style={{
                  fontFamily: "var(--font-geist-sans), sans-serif",
                  fontSize: "clamp(72px, 8.5vw, 124px)",
                  letterSpacing: "-0.06em",
                  lineHeight: 1,
                  height: "1em",
                  color: "#c9a84c",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={current}
                    className="block"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                  >
                    {pad(current + 1)}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="text-sm font-bold tracking-[0.25em]" style={{ color: "rgba(255,255,255,0.25)" }}>
                / {pad(steps.length)}
              </span>
            </div>

            <ul className="mt-8 flex flex-col gap-1">
              {steps.map((step, i) => (
                <li key={step.n}>
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    className="group flex items-center gap-4 py-1.5 text-left"
                  >
                    <span
                      className="block h-px transition-all duration-500"
                      style={{
                        width: current === i ? 36 : 14,
                        background: current === i ? "#c9a84c" : "rgba(255,255,255,0.2)",
                      }}
                    />
                    <span
                      className="text-[13px] font-semibold tracking-wide transition-colors duration-500 group-hover:text-white"
                      style={{ color: current === i ? "#ffffff" : "rgba(255,255,255,0.35)" }}
                    >
                      {step.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: the timeline */}
        <div ref={listRef} className="relative">
          {/* Track + scroll-drawn gold line. Phones get a still gold fade down the track instead. */}
          <div className="absolute left-[4px] top-2 bottom-0 w-px bg-white/10 lite:bg-[linear-gradient(to_bottom,#c9a84c,rgba(201,168,76,0.06))]">
            <motion.div className="w-full h-full origin-top lite:hidden" style={{ scaleY: lineScale, background: "#c9a84c" }} />
          </div>

          {steps.map((step, i) => (
            <StepRow
              key={step.n}
              step={step}
              index={i}
              isCurrent={current === i}
              isReached={i <= current}
              onCurrent={setCurrent}
              onOpen={() => setActive(i)}
            />
          ))}
        </div>
      </div>

      {/* Zero risk callout */}
      <motion.div data-still
        className="mx-6 xl:mx-auto max-w-7xl mt-16 md:mt-24 p-6 md:p-7 flex gap-4 items-start"
        style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)" }}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.7, ease }}
      >
        <div className="w-9 h-9 flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.25)" }}>
          <svg width="14" height="12" viewBox="0 0 14 12" fill="none">
            <path d="M1 6L5 10L13 2" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <p className="text-white font-bold text-sm mb-1">Zero risk guarantee</p>
          <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>
            If you see the demo and it&apos;s not for you — no hard feelings, no invoice, no awkward conversation.
            You walk away with nothing to lose. That&apos;s the whole point of doing the demo first.
          </p>
        </div>
      </motion.div>

      {/* Detail modal */}
      <AnimatePresence>
        {active !== null && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)" }}
              onClick={() => setActive(null)}
            />

            {/* ── Mobile: bottom sheet ── */}
            <motion.div
              className="fixed bottom-0 left-0 right-0 z-50 md:hidden flex flex-col overflow-hidden"
              style={{ maxHeight: "88vh", background: "#0f0f0f", borderTop: "1px solid rgba(201,168,76,0.3)" }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
                <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.2)" }} />
              </div>

              {/* Image banner */}
              <div className="relative flex-shrink-0" style={{ height: 160 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={steps[active].img} srcSet={steps[active].srcSet} sizes="(min-width: 768px) 40vw, 100vw" alt={steps[active].title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: steps[active].pos }} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #0f0f0f 0%, transparent 60%)" }} />
                <div className="absolute bottom-4 left-5 flex items-center gap-3">
                  <span className="text-[9px] font-black tracking-[0.25em] uppercase px-2.5 py-1" style={{ background: "rgba(201,168,76,0.15)", color: "#c9a84c", border: "1px solid rgba(201,168,76,0.3)" }}>
                    {steps[active].category}
                  </span>
                  <span className="text-[10px] font-black tracking-[0.2em]" style={{ color: "rgba(255,255,255,0.35)" }}>{steps[active].n} / 05</span>
                </div>
              </div>

              {/* Scrollable content */}
              <div className="flex flex-col overflow-y-auto px-5 pb-8 pt-4 gap-4">
                <div className="flex items-start justify-between">
                  <h3 className="font-black text-white leading-none pr-4" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(22px, 6vw, 30px)", letterSpacing: "-0.04em" }}>
                    {steps[active].title}
                  </h3>
                  <button onClick={() => setActive(null)} className="flex-shrink-0 w-9 h-9 flex items-center justify-center" style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.4)" }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>{steps[active].longDesc}</p>
                <p className="text-[9px] font-black tracking-[0.3em] uppercase" style={{ color: "rgba(201,168,76,0.5)" }}>What this includes</p>
                <div className="grid grid-cols-1 gap-3">
                  {steps[active].details.map((d) => (
                    <div key={d.title} className="p-3.5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#c9a84c" }} />
                        <p className="text-white font-bold text-[12px]">{d.title}</p>
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.35)" }}>{d.body}</p>
                    </div>
                  ))}
                </div>
                <a href="/contact" className="flex items-center justify-between px-5 py-4 text-[13px] font-black mt-2" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
                  Get a Free Demo
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
              </div>
            </motion.div>

            {/* ── Desktop: centred modal ── */}
            <div className="hidden md:flex fixed inset-0 z-50 items-center justify-center p-8" onClick={() => setActive(null)}>
              <motion.div
                className="relative w-full overflow-hidden"
                style={{ maxWidth: "900px", maxHeight: "calc(100vh - 120px)", background: "#0f0f0f", border: "1px solid rgba(201,168,76,0.25)" }}
                initial={{ opacity: 0, scale: 0.94, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 24 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, #c9a84c 40%, #c9a84c 60%, transparent)" }} />
                <div className="flex flex-col md:flex-row" style={{ maxHeight: "calc(100vh - 122px)" }}>
                  <div className="relative md:w-[42%] flex-shrink-0" style={{ minHeight: "220px" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={steps[active].img} srcSet={steps[active].srcSet} sizes="(min-width: 768px) 40vw, 100vw" alt={steps[active].title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: steps[active].pos }} />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 100%)" }} />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to right, transparent 60%, #0f0f0f 100%)" }} />
                    <div className="absolute top-6 left-6">
                      <span className="text-[11px] font-black tracking-[0.3em]" style={{ color: "rgba(255,255,255,0.4)" }}>{steps[active].n} / 05</span>
                    </div>
                    <div className="absolute bottom-6 left-6">
                      <span className="text-[9px] font-black tracking-[0.25em] uppercase px-3 py-1.5" style={{ background: "rgba(201,168,76,0.15)", color: "#c9a84c", border: "1px solid rgba(201,168,76,0.3)" }}>
                        {steps[active].category}
                      </span>
                    </div>
                  </div>
                  <motion.div data-still
                    className="flex flex-col flex-1 p-7 md:p-10 overflow-y-auto"
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
                  >
                    <motion.div data-still
                      className="flex items-start justify-between mb-6"
                      variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }}
                    >
                      <h3 className="font-black text-white leading-none pr-4" style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(26px, 3vw, 38px)", letterSpacing: "-0.04em" }}>
                        {steps[active].title}
                      </h3>
                      <button onClick={() => setActive(null)} className="flex-shrink-0 w-9 h-9 flex items-center justify-center transition-all duration-200 hover:border-white/40" style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.4)" }}>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                      </button>
                    </motion.div>

                    <motion.p data-still
                      className="text-[13px] leading-relaxed mb-8"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.42, ease } } }}
                    >
                      {steps[active].longDesc}
                    </motion.p>

                    <motion.p data-still
                      className="text-[9px] font-black tracking-[0.35em] uppercase mb-5"
                      style={{ color: "rgba(201,168,76,0.5)" }}
                      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease } } }}
                    >
                      What this includes
                    </motion.p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                      {steps[active].details.map((d) => (
                        <motion.div data-still
                          key={d.title}
                          className="p-4"
                          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
                          variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-1 h-1 rounded-full" style={{ background: "#c9a84c" }} />
                            <p className="text-white font-bold text-[12px]">{d.title}</p>
                          </div>
                          <p className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.35)" }}>{d.body}</p>
                        </motion.div>
                      ))}
                    </div>

                    <motion.a data-still
                      href="/contact"
                      className="mt-auto flex items-center justify-between px-6 py-4 text-[13px] font-black tracking-wide group"
                      style={{ background: "#c9a84c", color: "#0a0a0a" }}
                      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } }}
                    >
                      Get a Free Demo
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </motion.a>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}

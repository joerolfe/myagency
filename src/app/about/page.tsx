"use client";

import { useRef } from "react";
import { PACKAGES } from "@/lib/pricing";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Variants,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import useIsMobile from "@/lib/useIsMobile";
import CountUp from "@/components/CountUp";

const ease = [0.16, 1, 0.3, 1] as const;
const wipe = [0.76, 0, 0.24, 1] as const;

// The page-transition curtain takes about this long to lift, so the hero waits for it.
const ENTER_DELAY = 0.55;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

const line: Variants = {
  hidden: { y: "110%" },
  show: { y: 0, transition: { duration: 1.05, ease } },
};

const heroStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: ENTER_DELAY } },
};

const stats = [
  { to: 0, text: "Agreed", label: "Go-live date, before we start" },
  { to: PACKAGES.small.upfront, prefix: "£", label: "Websites from" },
  { to: 100, suffix: "%", label: "Satisfaction or walk away" },
  { to: 3, label: "Brands owned & operated" },
];

const skills = [
  "Web Design", "Next.js / React", "AI Automations", "SEO",
  "Python", "Brand Strategy", "Content Creation", "Bot Development",
];

const values = [
  {
    title: "Results over aesthetics",
    body: "A site that looks great but doesn't bring in work is just an expensive business card. Everything I build is designed to convert visitors into paying customers.",
  },
  {
    title: "No jargon, no faff",
    body: "I explain everything in plain English. You'll always know what I'm doing, why I'm doing it, and what it means for your business.",
  },
  {
    title: "You own your site and data",
    body: "You own your website, content and data. On Premium and Business System, I own the underlying admin or business system software and license it to you while your monthly plan is paid.",
  },
  {
    title: "Speed without cutting corners",
    body: "Most website demos are ready in 48 hours. That doesn't mean rushed — it means I don't waste your time or mine on unnecessary back-and-forth.",
  },
];

const story = [
  "I've spent years building brands online — growing audiences from scratch, figuring out what actually makes people click, buy, and come back. That's not theory. That's experience.",
  "I took those same skills and turned them toward something more grounded — helping local businesses look and feel the part online. Plumbers, roofers, barbers, landscapers — trades that are brilliant at what they do, but invisible on the internet.",
  "Every site I build is designed with one goal: more work for you. Not just something that looks good in a portfolio — something that actually brings customers through the door.",
  "I keep my client list small on purpose. When you work with me, you're not handed off to a junior or lost in a queue. You get me — start to finish.",
];

const STORY_HEADING = "Built brands online. Now I build them for you.".split(" ");

const headingStyle: React.CSSProperties = {
  fontFamily: "var(--font-geist-sans), sans-serif",
  fontSize: "clamp(28px, 4vw, 52px)",
  letterSpacing: "-0.04em",
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-black tracking-[0.4em] uppercase mb-4" style={{ color: "#c9a84c" }}>
      {children}
    </p>
  );
}

/** Section heading whose line rises out from behind a mask as it scrolls into view. */
function RevealHeading({ eyebrow, children }: { eyebrow: string; children: string }) {
  return (
    <motion.div data-still
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
    >
      <motion.div data-still variants={fadeUp}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </motion.div>
      <h2 className="font-black text-white leading-none overflow-hidden" style={{ ...headingStyle, paddingBottom: "0.14em" }}>
        <motion.span data-still className="block" variants={line}>
          {children}
        </motion.span>
      </h2>
    </motion.div>
  );
}

/** One word of the story heading — brightens as the scroll passes its slice of the range. */
function FillWord({ children, progress, from, to }: { children: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, (p) => 0.16 + 0.84 * clamp01((p - from) / (to - from)));
  return (
    <motion.span data-still className="inline-block" style={{ opacity, marginRight: "0.24em" }}>
      {children}
    </motion.span>
  );
}

/** A story paragraph that lights up as it rises toward the middle of the screen. */
function StoryParagraph({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useReducedMotion();
  const lite = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "start 0.5"] });
  const opacity = useTransform(scrollYProgress, (p) => (reduceMotion ? 1 : 0.18 + 0.82 * clamp01(p)));
  const y = useTransform(scrollYProgress, (p) => (reduceMotion ? 0 : 18 * (1 - clamp01(p))));
  return (
    <motion.p
      ref={ref}
      data-still
      className="text-[16px] md:text-[18px] leading-relaxed"
      style={lite ? { color: "rgba(255,255,255,0.72)" } : { color: "rgba(255,255,255,0.72)", opacity, y }}
    >
      {children}
    </motion.p>
  );
}

/** A value card that pins near the top; later cards slide up and stack over it while it eases back. */
function ValueCard({
  value,
  index,
  total,
  progress,
}: {
  value: (typeof values)[number];
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  const reduceMotion = prefersReduced || lite;
  // How many cards have stacked on top of this one so far (fractional).
  const covered = (p: number) => Math.min(total - 1 - index, Math.max(0, p * total - index - 0.55));
  const scale = useTransform(progress, (p) => (reduceMotion ? 1 : 1 - 0.035 * covered(p)));
  const dim = useTransform(progress, (p) => (reduceMotion ? 0 : Math.min(0.55, 0.22 * covered(p))));

  return (
    // Phones get a plain list: no pinning, no stacking.
    <div className="md:sticky lite:static" style={{ top: `calc(96px + ${index * 18}px)` }}>
      <motion.div
        data-still
        className="relative overflow-hidden p-7 md:p-12 mb-4 md:mb-8 md:min-h-[clamp(220px,30vh,300px)] md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] md:gap-10 md:items-start"
        style={{
          scale: lite ? 1 : scale,
          transformOrigin: "50% 0%",
          background: "#111",
          border: "1px solid rgba(255,255,255,0.09)",
          boxShadow: lite ? "none" : "0 -24px 60px rgba(0,0,0,0.55)",
        }}
      >
        <div className="flex items-baseline gap-3 mb-5 md:mb-0">
          <span
            className="font-semibold leading-none"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(44px, 6vw, 84px)", letterSpacing: "-0.06em", color: "#c9a84c" }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[11px] font-bold tracking-[0.25em]" style={{ color: "rgba(255,255,255,0.25)" }}>
            / {String(total).padStart(2, "0")}
          </span>
        </div>
        <div>
          <h3
            className="font-black text-white leading-tight mb-3"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(22px, 2.8vw, 38px)", letterSpacing: "-0.035em" }}
          >
            {value.title}
          </h3>
          <p className="text-[15px] md:text-[17px] leading-relaxed max-w-xl" style={{ color: "rgba(255,255,255,0.5)" }}>
            {value.body}
          </p>
        </div>
        {/* Darkens as later cards stack on top */}
        <motion.div className="absolute inset-0 pointer-events-none lite:hidden" style={{ background: "#0a0a0a", opacity: dim }} />
      </motion.div>
    </div>
  );
}

/** One row of oversized skill names that slides sideways as the page scrolls. */
function SkillRow({ progress, direction, offset }: { progress: MotionValue<number>; direction: 1 | -1; offset: number }) {
  const reduceMotion = useReducedMotion();
  const x = useTransform(progress, (p) => {
    const travel = reduceMotion ? 0 : 22 * p; // % of the row's own width
    return `${direction === 1 ? -travel - 2 : travel - 26}%`;
  });
  const row = [...skills.slice(offset), ...skills.slice(0, offset)];
  const items = [...row, ...row, ...row];
  return (
    <motion.div className="flex whitespace-nowrap w-max" style={{ x }}>
      {items.map((s, i) => (
        <span
          key={i}
          className="flex items-center font-semibold"
          style={{
            fontFamily: "var(--font-geist-sans), sans-serif",
            fontSize: "clamp(30px, 5.4vw, 80px)",
            letterSpacing: "-0.045em",
            lineHeight: 1.15,
            color: i % 2 === 0 ? "#ffffff" : "rgba(201,168,76,0.42)",
          }}
        >
          {s}
          <span className="mx-6 md:mx-10 block w-2 h-2 rounded-full flex-shrink-0" style={{ background: "#c9a84c" }} />
        </span>
      ))}
    </motion.div>
  );
}

export default function AboutPage() {
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  // Scroll-linked effects are skipped on phones and for reduced-motion users.
  const reduceMotion = prefersReduced || lite;

  // Hero: photo drifts inside its frame and the text eases away as you scroll off.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const photoY = useTransform(heroProgress, (p) => (reduceMotion ? "0%" : `${-7 + 14 * p}%`));
  const textY = useTransform(heroProgress, (p) => (reduceMotion ? 0 : -70 * p));
  const textOpacity = useTransform(heroProgress, (p) => (reduceMotion ? 1 : 1 - clamp01((p - 0.35) / 0.5)));
  const glowY = useTransform(heroProgress, (p) => (reduceMotion ? 0 : 160 * p));

  // Story: heading fills in word by word while it's pinned beside the paragraphs.
  const storyRef = useRef<HTMLElement>(null);
  const { scrollYProgress: storyProgress } = useScroll({ target: storyRef, offset: ["start 0.75", "start 0.1"] });

  // Values: drives the stacking cards.
  const valuesRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: valuesProgress } = useScroll({ target: valuesRef, offset: ["start 0.3", "end 0.6"] });

  // Skills: drives the sliding rows.
  const skillsRef = useRef<HTMLElement>(null);
  const { scrollYProgress: skillsProgress } = useScroll({ target: skillsRef, offset: ["start end", "end start"] });

  return (
    <main style={{ background: "#0a0a0a" }}>
      <HomeNav />

      {/* ── Hero ── */}
      <section ref={heroRef} className="min-h-screen flex flex-col justify-end px-6 md:px-12 pb-16 pt-32 relative overflow-hidden">
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ y: glowY, background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(201,168,76,0.1) 0%, transparent 70%)" }}
        />

        <div className="max-w-6xl mx-auto w-full relative">
          <motion.div data-still
            variants={heroStagger}
            initial="hidden"
            animate="show"
            className="grid md:grid-cols-2 gap-12 md:gap-20 items-end"
          >
            {/* Left — text */}
            <motion.div style={{ y: textY, opacity: textOpacity }}>
              <motion.div data-still variants={fadeUp}>
                <p className="text-[10px] font-black tracking-[0.4em] uppercase mb-6" style={{ color: "#c9a84c" }}>
                  About
                </p>
              </motion.div>
              <h1
                className="font-black text-white mb-6"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(32px, 5vw, 72px)", letterSpacing: "-0.045em", lineHeight: 1 }}
              >
                {[
                  { text: "I’m Joe.", gold: false },
                  { text: "No agency,", gold: true },
                  { text: "just quality conversion.", gold: false },
                ].map((l) => (
                  <span key={l.text} className="block overflow-hidden" style={{ paddingBottom: "0.14em", marginBottom: "-0.14em" }}>
                    <motion.span data-still className="block" variants={prefersReduced ? fadeUp : line} style={l.gold ? { color: "#c9a84c" } : undefined}>
                      {l.text}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.p data-still variants={fadeUp} className="text-base md:text-lg leading-relaxed max-w-md" style={{ color: "rgba(255,255,255,0.45)" }}>
                Based near Burton upon Trent, working with businesses across the UK. Helping local tradespeople and small businesses get online, get found, and get more customers — without the agency price tag.
              </motion.p>

              <motion.div data-still variants={fadeUp} className="mt-8 flex items-center gap-5">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 text-[12px] font-black tracking-wide transition-[filter] duration-300 hover:brightness-110"
                  style={{ background: "#c9a84c", color: "#0a0a0a" }}
                >
                  Work with me
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
                <Link
                  href="/services"
                  className="text-[12px] font-black tracking-[0.1em] uppercase transition-colors duration-200 hover:text-white"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                >
                  See my work
                </Link>
              </motion.div>
            </motion.div>

            {/* Right — photo: wipes open from the bottom, then drifts inside its frame on scroll */}
            <div className="relative aspect-[3/4] max-w-sm mx-auto md:mx-0 md:ml-auto w-full">
              <motion.div
                className="absolute inset-0 overflow-hidden"
                initial={prefersReduced ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
                animate={prefersReduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
                transition={{ duration: 1.3, ease: wipe, delay: ENTER_DELAY + 0.1 }}
              >
                <motion.div
                  className="absolute left-0 w-full"
                  style={{ top: "-8%", height: "116%", y: photoY }}
                  initial={prefersReduced ? false : { scale: 1.25 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.8, ease, delay: ENTER_DELAY + 0.1 }}
                >
                  <Image src="/joe.png" alt="Joseph Rolfe" fill className="object-cover object-top" priority />
                </motion.div>
              </motion.div>
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{ border: "1px solid rgba(201,168,76,0.2)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: ENTER_DELAY + 1 }}
              />
              {/* Gold corner accents slide into place */}
              <motion.div
                className="absolute top-0 left-0 w-8 h-8"
                style={{ borderTop: "2px solid #c9a84c", borderLeft: "2px solid #c9a84c" }}
                initial={{ opacity: 0, x: 14, y: 14 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.9, ease, delay: ENTER_DELAY + 1.1 }}
              />
              <motion.div
                className="absolute bottom-0 right-0 w-8 h-8"
                style={{ borderBottom: "2px solid #c9a84c", borderRight: "2px solid #c9a84c" }}
                initial={{ opacity: 0, x: -14, y: -14 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.9, ease, delay: ENTER_DELAY + 1.1 }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="px-6 relative">
        <motion.div data-still
          className="absolute top-0 left-0 right-0 h-px origin-left"
          style={{ background: "rgba(255,255,255,0.1)" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: wipe }}
        />
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div data-still
              key={s.label}
              // Phones: a tidy 2×2 — left column flush, a rule between the rows.
              className={`relative py-9 md:py-16 pl-5 md:px-8 first:pl-0 ${i % 2 === 0 ? "max-md:pl-0" : ""} ${i >= 2 ? "max-md:border-t max-md:border-white/[0.07]" : ""}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: i * 0.1, ease }}
            >
              {i > 0 && (
                <motion.span data-still
                  className={`absolute left-0 top-8 bottom-8 md:top-10 md:bottom-10 w-px origin-top ${i === 2 ? "hidden md:block" : ""}`}
                  style={{ background: "rgba(255,255,255,0.08)" }}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: wipe }}
                />
              )}
              <p
                className="font-black leading-none mb-3"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(36px, 4.6vw, 64px)", letterSpacing: "-0.045em", color: "#c9a84c", fontVariantNumeric: "tabular-nums" }}
              >
                {"text" in s && s.text ? s.text : <CountUp to={s.to} prefix={s.prefix} suffix={s.suffix} duration={1600} />}
              </p>
              <p className="text-[12px] leading-snug pr-2" style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Story ── */}
      <section ref={storyRef} className="py-24 md:py-40 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-20 items-start">
          <div className="md:sticky md:top-32">
            <Eyebrow>My Story</Eyebrow>
            <h2 className="font-black text-white" style={{ ...headingStyle, fontSize: "clamp(32px, 4.6vw, 64px)", lineHeight: 1.02 }}>
              {STORY_HEADING.map((w, i) =>
                reduceMotion ? (
                  <span key={i} className="inline-block" style={{ marginRight: "0.24em" }}>{w}</span>
                ) : (
                  <FillWord key={i} progress={storyProgress} from={i / STORY_HEADING.length} to={Math.min(1, (i + 2.5) / STORY_HEADING.length)}>
                    {w}
                  </FillWord>
                )
              )}
            </h2>
          </div>

          <div className="space-y-8 md:space-y-12 md:pt-2">
            {story.map((p) => (
              <StoryParagraph key={p.slice(0, 24)}>{p}</StoryParagraph>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="pt-24 md:pt-32 pb-16 md:pb-24 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="mb-12 md:mb-16">
            <RevealHeading eyebrow="How I work">What you can expect</RevealHeading>
          </div>

          <div ref={valuesRef}>
            {values.map((v, i) => (
              <ValueCard key={v.title} value={v} index={i} total={values.length} progress={valuesProgress} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Skills ── */}
      <section ref={skillsRef} className="py-24 md:py-32" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", overflowX: "clip" }}>
        <div className="px-6 mb-12 md:mb-16">
          <div className="max-w-6xl mx-auto">
            <RevealHeading eyebrow="Skills">What I bring to the table</RevealHeading>
          </div>
        </div>

        <div className="flex flex-col gap-2 md:gap-4 lite:hidden">
          <SkillRow progress={skillsProgress} direction={1} offset={0} />
          <SkillRow progress={skillsProgress} direction={-1} offset={4} />
        </div>

        {/* Phones: the same skills, laid out still */}
        <ul className="hidden lite:flex flex-wrap gap-2.5 px-6 max-w-6xl mx-auto">
          {skills.map((s, i) => (
            <li
              key={s}
              className="px-4 py-2.5 text-[14px] font-semibold"
              style={{
                fontFamily: "var(--font-geist-sans), sans-serif",
                letterSpacing: "-0.01em",
                color: i % 3 === 0 ? "#c9a84c" : "rgba(255,255,255,0.85)",
                background: i % 3 === 0 ? "rgba(201,168,76,0.08)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${i % 3 === 0 ? "rgba(201,168,76,0.3)" : "rgba(255,255,255,0.1)"}`,
              }}
            >
              {s}
            </li>
          ))}
        </ul>
      </section>

      <HomeFooter />
    </main>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import useIsMobile from "@/lib/useIsMobile";

const ease = [0.16, 1, 0.3, 1] as const;
// The page-transition curtain takes about this long to lift, so the hero waits for it.
const ENTER_DELAY = 0.55;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const blurUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease } },
};
const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const heroStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: ENTER_DELAY } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};
const line: Variants = {
  hidden: { y: "110%" },
  show: { y: 0, transition: { duration: 1.05, ease } },
};

// Pricing: table card + bundle card stagger in, then rows stagger within the table.
const cardsStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};
const rowStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const h2Style: React.CSSProperties = {
  fontFamily: "var(--font-geist-sans)",
  fontSize: "clamp(28px,4vw,52px)",
  letterSpacing: "-0.04em",
};

// ── Data ──────────────────────────────────────────────────────────────────────

const automations = [
  { title: "Missed Call Text-Back", setup: 125, monthly: 30, description: "Miss a call on a job? They get a text straight away, so they don't ring the next trade on Google." },
  { title: "Google Review Requests", setup: 125, monthly: 25, description: "Customers get a friendly text after each job asking for a Google review, with the link ready to tap." },
  { title: "Lead Follow-Up", setup: 150, monthly: 35, description: "Enquiries that haven't booked get automatic follow-up texts, so no lead goes cold." },
  { title: "Appointment Reminders", setup: 125, monthly: 25, description: "Customers get a reminder text the day before, so fewer no-shows and wasted trips." },
  { title: "Website Chatbot", setup: 200, monthly: 40, description: "Answers questions on your website 24/7 and captures the customer's details for you." },
];

// Example conversations shown on the phone demo — one per automation, same order as above.
type Bubble = { from: "biz" | "cust" | "sys"; text: string };
const threads: Bubble[][] = [
  [
    { from: "sys", text: "Missed call · 2:14 pm" },
    { from: "biz", text: "Hi, sorry we missed your call — we're on a job right now. What can we help with? We'll ring you straight back." },
    { from: "cust", text: "No worries. Need a quote for a boiler service" },
    { from: "biz", text: "Perfect, thanks. We'll call you within the hour." },
  ],
  [
    { from: "sys", text: "Job marked complete" },
    { from: "biz", text: "Thanks for choosing us today! If you were happy with the work, a quick Google review would mean a lot. Tap here: g.page/your-business" },
    { from: "cust", text: "Done — 5 stars. Cheers!" },
  ],
  [
    { from: "sys", text: "Enquiry · 3 days, no booking" },
    { from: "biz", text: "Hi Sarah, just following up on your enquiry from Tuesday. Would you still like a quote? Happy to pop round this week." },
    { from: "cust", text: "Yes please, Thursday works" },
    { from: "biz", text: "Great — Thursday it is. See you then." },
  ],
  [
    { from: "sys", text: "Appointment tomorrow · 9:00 am" },
    { from: "biz", text: "Reminder: we're booked in with you tomorrow at 9am. Reply C to confirm or R to rearrange." },
    { from: "cust", text: "C" },
    { from: "biz", text: "Confirmed. See you at 9." },
  ],
  [
    { from: "sys", text: "Website chat · 11:42 pm" },
    { from: "cust", text: "Do you cover Burton?" },
    { from: "biz", text: "We do — Burton and the surrounding area. Want a free quote? Leave your name and number and we'll call you back." },
    { from: "cust", text: "Mark, 07700 900123" },
  ],
];

const trialPoints = [
  { n: "01", title: "I set it up", body: "Built and tested for your business. Nothing for you to install or learn." },
  { n: "02", title: "It runs for 14 days", body: "Live in your business, handling real calls, enquiries and reviews." },
  { n: "03", title: "Keep it or walk away", body: "Happy with it? It carries on. Not for you? You pay nothing." },
];

// The four automations included in the Full Automation Bundle below.
const bundleIncludes = ["Missed Call Text-Back", "Google Review Requests", "Lead Follow-Up", "Appointment Reminders"];
const bundleAutomations = automations.filter((a) => bundleIncludes.includes(a.title));
const bundleSetup = 350;
const bundleMonthly = 75;
const bundleSetupSavings = bundleAutomations.reduce((sum, a) => sum + a.setup, 0) - bundleSetup;
const bundleMonthlySavings = bundleAutomations.reduce((sum, a) => sum + a.monthly, 0) - bundleMonthly;

const steps = [
  { n: "1", title: "You tell me what you need", body: "We have a quick call or WhatsApp chat. I find out how your business works and which automations will make the biggest difference." },
  { n: "2", title: "I build it for you", body: "I set everything up using professional automation tools. No logins, no software for you to learn. I handle it all." },
  { n: "3", title: "We test it together", body: "I walk you through exactly how it works and we test it live so you can see it in action before it goes live." },
  { n: "4", title: "It runs itself", body: "Your automations go live. I monitor them and handle any issues. You just watch the leads and reviews come in." },
];

const faqs = [
  { q: "How does the 14-day free trial work?", a: "I set the automation up and it runs in your business for 14 days, free. If it's not for you, tell me before the 14 days are up and you pay nothing. If you keep it, the setup fee and monthly retainer start from there." },
  { q: "What exactly is an automation?", a: "It's a system I set up that does a repetitive task for you automatically — like sending a text when someone calls, or asking for a review after a job. You don't touch it, it just runs." },
  { q: "Do I need any technical knowledge?", a: "None at all. I build it, test it, and manage it. You just see the results." },
  { q: "How long does setup take?", a: "Most automations are live within 48 hours of us agreeing to go ahead." },
  { q: "What if something stops working?", a: "That's what the monthly retainer covers. I monitor everything and fix any issues — you don't need to do anything." },
  { q: "Can I get automations without a website?", a: "Yes — automations work alongside your existing website or Google listing. You don't need a new website to get started." },
  { q: "Can I cancel?", a: "Yes, rolling monthly. Cancel anytime with 30 days notice." },
];

// ── Components ────────────────────────────────────────────────────────────────

/** An example text conversation. Bubbles pop in one after another. */
function Thread({ bubbles, compact = false }: { bubbles: Bubble[]; compact?: boolean }) {
  return (
    <motion.div data-still
      className="flex flex-col gap-2.5"
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: compact ? 0.26 : 0.42, delayChildren: 0.15 } } }}
    >
      {bubbles.map((b, i) =>
        b.from === "sys" ? (
          <motion.p data-still
            key={i}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.4 } } }}
            className="self-center text-[10px] font-bold tracking-[0.12em] uppercase px-3 py-1 mb-1"
            style={{ color: "rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.05)", borderRadius: 999 }}
          >
            {b.text}
          </motion.p>
        ) : (
          <motion.p data-still
            key={i}
            variants={{ hidden: { opacity: 0, y: 10, scale: 0.94 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease } } }}
            className={`max-w-[84%] px-3.5 py-2.5 leading-snug ${compact ? "text-[13px]" : "text-[13.5px]"} ${b.from === "biz" ? "self-end" : "self-start"}`}
            style={
              b.from === "biz"
                ? { background: "#c9a84c", color: "#0a0a0a", borderRadius: "16px 16px 4px 16px", transformOrigin: "100% 100%", fontWeight: 500 }
                : { background: "#232325", color: "rgba(255,255,255,0.88)", borderRadius: "16px 16px 16px 4px", transformOrigin: "0% 100%" }
            }
          >
            {b.text}
          </motion.p>
        )
      )}
    </motion.div>
  );
}

/** The phone that sits beside the list and swaps conversation as you scroll. */
function DemoPhone({ current }: { current: number }) {
  return (
    <div
      className="relative mx-auto"
      style={{
        width: 300,
        height: 590,
        borderRadius: 46,
        background: "#050506",
        border: "3px solid #2c2c2f",
        boxShadow: "0 50px 120px rgba(0,0,0,0.7), 0 0 100px rgba(201,168,76,0.09)",
      }}
    >
      <span className="absolute left-1/2 -translate-x-1/2 top-3 block" style={{ width: 86, height: 24, borderRadius: 999, background: "#000" }} />
      <div className="absolute inset-[9px] overflow-hidden flex flex-col" style={{ borderRadius: 36, background: "#0d0d0e" }}>
        {/* Conversation header */}
        <div className="pt-11 pb-3 px-5 flex items-center gap-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <span className="flex items-center justify-center w-8 h-8 rounded-full text-[11px] font-black" style={{ background: "rgba(201,168,76,0.15)", color: "#c9a84c" }}>YB</span>
          <div>
            <p className="text-[13px] font-bold text-white leading-tight">Your Business</p>
            <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>Automated · example</p>
          </div>
        </div>
        <div className="flex-1 px-4 py-5 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div key={current} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
              <Thread bubbles={threads[current]} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** One automation in the scrolling list. Reports when it crosses the middle of the screen. */
function AutomationRow({
  automation,
  index,
  isCurrent,
  onCurrent,
}: {
  automation: (typeof automations)[number];
  index: number;
  isCurrent: boolean;
  onCurrent: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lite = useIsMobile();
  const atCentre = useInView(ref, { margin: "-50% 0px -50% 0px" });
  const seen = useInView(ref, { once: true, margin: "-20% 0px -20% 0px" });
  useEffect(() => {
    if (atCentre) onCurrent(index);
  }, [atCentre, index, onCurrent]);

  return (
    <div ref={ref} className="py-10 md:py-0 md:min-h-[62vh] flex flex-col justify-center" style={{ borderTop: index > 0 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
      <motion.div data-still animate={{ opacity: isCurrent || lite ? 1 : 0.32 }} transition={{ duration: 0.5, ease }}>
        <p className="text-[11px] font-black tracking-[0.3em] mb-4" style={{ color: "#c9a84c" }}>
          {String(index + 1).padStart(2, "0")} <span style={{ color: "rgba(255,255,255,0.25)" }}>/ {String(automations.length).padStart(2, "0")}</span>
        </p>
        <h3 className="font-black text-white mb-4" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(26px,3.4vw,46px)", letterSpacing: "-0.04em", lineHeight: 1.04 }}>
          {automation.title}
        </h3>
        <p className="text-[15px] md:text-[17px] leading-relaxed max-w-md mb-6" style={{ color: "rgba(255,255,255,0.55)" }}>
          {automation.description}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span style={{ color: "rgba(255,255,255,0.45)" }}>£{automation.setup} setup</span>
          <span className="font-black" style={{ color: "#c9a84c" }}>£{automation.monthly}/mo</span>
          <span className="text-[10px] font-black tracking-[0.15em] uppercase px-2.5 py-1" style={{ background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.25)", color: "#c9a84c" }}>
            14 days free
          </span>
        </div>
      </motion.div>

      {/* On phones there's no side-by-side demo, so each automation shows its own conversation */}
      <div className="md:hidden mt-7 p-4" style={{ background: "#0d0d0e", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 18, minHeight: 150 }}>
        {(seen || lite) && <Thread bubbles={threads[index]} compact />}
      </div>
    </div>
  );
}

/** One step on the process timeline — lights up once the scroll-drawn line reaches it. */
function ProcessStep({ step, index, total, progress }: { step: (typeof steps)[number]; index: number; total: number; progress: MotionValue<number> }) {
  const at = index / (total - 1);
  const lit = (p: number) => clamp01((p - at + 0.12) / 0.12);
  const opacity = useTransform(progress, (p) => 0.35 + 0.65 * lit(p));
  const fill = useTransform(progress, (p) => lit(p));
  const numberColour = useTransform(progress, (p) => (lit(p) > 0.5 ? "#0a0a0a" : "#c9a84c"));
  // Phones show the steps still: gold numbers in outline squares, no fill tracking the scroll.
  const lite = useIsMobile();
  const last = index === total - 1;
  return (
    <div className="relative flex gap-7 md:gap-10">
      <div className="relative flex-shrink-0 w-11 h-11 flex items-center justify-center font-black text-sm" style={{ background: "#0a0a0a", border: "1px solid rgba(201,168,76,0.35)", color: "#c9a84c", fontFamily: "var(--font-geist-sans)" }}>
        <motion.span className="absolute inset-0 lite:hidden" style={{ background: "#c9a84c", opacity: fill }} />
        <motion.span className="relative" style={{ color: lite ? "#c9a84c" : numberColour }}>{step.n}</motion.span>
      </div>
      <motion.div data-still className={`${last ? "" : "pb-12 md:pb-16"} pt-2`} style={{ opacity }}>
        <h3 className="font-black text-white mb-2" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(18px,2vw,24px)", letterSpacing: "-0.03em" }}>{step.title}</h3>
        <p className="text-sm md:text-[15px] leading-relaxed max-w-lg" style={{ color: "rgba(255,255,255,0.5)" }}>{step.body}</p>
      </motion.div>
    </div>
  );
}

function FAQ() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
      {faqs.map((faq, i) => (
        <div key={i} style={{ borderBottom: i < faqs.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
          <button className="w-full text-left px-6 py-5 flex items-center justify-between gap-6 transition-colors duration-150 hover:bg-white/[0.02]" onClick={() => setOpen(open === i ? null : i)}>
            <span className="font-bold text-sm leading-snug" style={{ color: open === i ? "#c9a84c" : "rgba(255,255,255,0.8)" }}>{faq.q}</span>
            <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.25, ease: [0.16,1,0.3,1] }} className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-sm" style={{ border: `1px solid ${open === i ? "#c9a84c" : "rgba(255,255,255,0.2)"}`, color: open === i ? "#c9a84c" : "rgba(255,255,255,0.4)" }}>+</motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div key="a" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.16,1,0.3,1] }} className="overflow-hidden">
                <div className="px-6 pb-5" style={{ borderLeft: "2px solid #c9a84c" }}>
                  <p className="leading-relaxed text-sm pt-1" style={{ color: "rgba(255,255,255,0.45)" }}>{faq.a}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AutomationsPage() {
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  // Scroll-linked effects are skipped on phones and for reduced-motion users.
  const reduceMotion = prefersReduced || lite;
  const cardFade: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 28 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0.3 : 0.6, ease } },
  };
  const rowItem: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0.3 : 0.4, ease } },
  };

  // Hero: glows drift at different speeds and the text eases away as you scroll off.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const glowA = useTransform(heroProgress, (p) => (reduceMotion ? 0 : 180 * p));
  const glowB = useTransform(heroProgress, (p) => (reduceMotion ? 0 : -110 * p));
  const heroY = useTransform(heroProgress, (p) => (reduceMotion ? 0 : -60 * p));
  const heroOpacity = useTransform(heroProgress, (p) => (reduceMotion ? 1 : 1 - clamp01((p - 0.4) / 0.5)));

  // Which automation the phone demo is showing.
  const [current, setCurrent] = useState(0);

  // Process: gold line draws down the steps with the scroll.
  const processRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: processRaw } = useScroll({ target: processRef, offset: ["start 0.65", "end 0.55"] });
  const processProgress = useSpring(processRaw, { stiffness: 120, damping: 26, mass: 0.4 });

  return (
    <main style={{ background: "#0a0a0a" }}>
      <HomeNav />

      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden pt-36 md:pt-44 pb-24 md:pb-32 px-6">
        <motion.div className="absolute top-[-8%] right-[-8%] w-[600px] h-[600px] rounded-full pointer-events-none" style={{ y: glowA, background: "radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 65%)" }} />
        <motion.div className="absolute bottom-[-5%] left-[-5%] w-[450px] h-[450px] rounded-full pointer-events-none" style={{ y: glowB, background: "radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 65%)" }} />

        <motion.div className="relative max-w-4xl mx-auto text-center" style={{ y: heroY, opacity: heroOpacity }}>
          <motion.div data-still variants={heroStagger} initial="hidden" animate="show">
            <motion.div data-still variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 mb-7" style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.25)" }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#c9a84c" }} />
              <span className="text-xs font-bold" style={{ color: "#c9a84c" }}>14-day free trial on every automation</span>
            </motion.div>
            <h1 className="font-black text-white mb-7" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(38px,6.6vw,92px)", letterSpacing: "-0.045em", lineHeight: 0.98 }}>
              {[
                { text: "Your business,", gold: false },
                { text: "running on autopilot", gold: true },
              ].map((l) => (
                <span key={l.text} className="block overflow-hidden" style={{ paddingBottom: "0.14em", marginBottom: "-0.14em" }}>
                  <motion.span data-still className="block" variants={prefersReduced ? fadeUp : line} style={l.gold ? { color: "#c9a84c" } : undefined}>{l.text}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p data-still variants={fadeUp} className="text-base md:text-lg leading-relaxed max-w-xl mx-auto mb-10" style={{ color: "rgba(255,255,255,0.5)" }}>
              I set up smart automations that handle your follow-ups, review requests, and missed calls — automatically. No tech knowledge needed. You just get the results.
            </motion.p>
            <motion.div data-still variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
              <Link href="/contact" className="group inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-black transition-[filter] duration-300 hover:brightness-110" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
                Start Your 14-Day Free Trial
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <a href="#automation-pricing" className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold transition-colors duration-200 hover:border-white/30 hover:text-white" style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)" }}>See Pricing</a>
            </motion.div>
            <motion.div data-still variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {[{ value: "14 days", label: "Free trial" }, { value: "48hr", label: "Setup" }, { value: "Pays", label: "for itself" }, { value: "Zero", label: "effort from you" }].map((s) => (
                <div key={s.label} className="py-4 px-3 text-center" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="font-black text-xl mb-0.5" style={{ color: "#c9a84c", fontFamily: "var(--font-geist-sans)" }}>{s.value}</div>
                  <div className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* What it does — scroll through the automations, the phone shows each one working */}
      <section className="pt-24 md:pt-32 pb-10 md:pb-0 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-6xl mx-auto">
          <motion.div data-still className="mb-4 md:mb-0" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
            <motion.p data-still variants={blurUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-4" style={{ color: "#c9a84c" }}>What I automate</motion.p>
            <motion.h2 data-still variants={blurUp} className="font-black text-white max-w-2xl" style={{ ...h2Style, lineHeight: 1.02 }}>See it working before you buy it</motion.h2>
          </motion.div>

          <div className="md:grid md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-16">
            <div>
              {automations.map((a, i) => (
                <AutomationRow key={a.title} automation={a} index={i} isCurrent={current === i} onCurrent={setCurrent} />
              ))}
            </div>
            <div className="hidden md:block">
              <div className="sticky" style={{ top: "max(96px, calc(50vh - 295px))" }}>
                <DemoPhone current={current} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Free trial */}
      <section className="py-24 md:py-36 px-6 relative overflow-hidden" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 50%, rgba(201,168,76,0.09) 0%, transparent 70%)" }} />
        <div className="relative max-w-5xl mx-auto">
          <motion.div data-still className="text-center mb-14 md:mb-20" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
            <motion.p data-still variants={blurUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-5" style={{ color: "#c9a84c" }}>Free trial</motion.p>
            <h2 className="font-black text-white overflow-hidden" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(40px,8vw,112px)", letterSpacing: "-0.05em", lineHeight: 0.98, paddingBottom: "0.12em" }}>
              <motion.span data-still className="block" variants={prefersReduced ? fadeUp : line}>
                Try it free for <span className="whitespace-nowrap" style={{ color: "#c9a84c" }}>14 days.</span>
              </motion.span>
            </h2>
            <motion.p data-still variants={blurUp} className="mt-6 text-base md:text-lg leading-relaxed max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.5)" }}>
              See what it does for your business before you pay for it. If it isn&apos;t earning its keep after 14 days, you walk away and pay nothing.
            </motion.p>
          </motion.div>

          <motion.div data-still className="grid md:grid-cols-3" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14 } } }} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
            {trialPoints.map((t, i) => (
              <motion.div data-still key={t.n} variants={fadeUp} className={`py-8 md:py-2 md:px-10 first:md:pl-0 last:md:pr-0 border-white/[0.08] ${i > 0 ? "max-md:border-t md:border-l" : ""}`}>
                <p className="text-[11px] font-black tracking-[0.3em] mb-4" style={{ color: "#c9a84c" }}>{t.n}</p>
                <h3 className="font-black text-white mb-2" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(20px,2.2vw,28px)", letterSpacing: "-0.035em" }}>{t.title}</h3>
                <p className="text-sm md:text-[15px] leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>{t.body}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div data-still className="mt-14 text-center" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, ease }}>
            <Link href="/contact" className="group inline-flex items-center gap-2.5 px-8 py-4 text-sm font-black transition-[filter] duration-300 hover:brightness-110" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
              Start Your 14-Day Free Trial
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-3xl mx-auto">
          <motion.div data-still className="text-center mb-14 md:mb-20" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
            <motion.p data-still variants={blurUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-4" style={{ color: "#c9a84c" }}>Process</motion.p>
            <motion.h2 data-still variants={blurUp} className="font-black text-white" style={h2Style}>Up and running in 48 hours</motion.h2>
          </motion.div>
          <div ref={processRef} className="relative">
            {/* Track + scroll-drawn gold line behind the step numbers */}
            {/* Phones get a still gold fade down the track instead of the scroll-drawn line */}
            <div className="absolute top-5 bottom-5 w-px bg-white/10 lite:bg-[linear-gradient(to_bottom,#c9a84c,rgba(201,168,76,0.08))]" style={{ left: 21.5 }}>
              <motion.div className="w-full h-full origin-top lite:hidden" style={{ scaleY: prefersReduced ? 1 : processProgress, background: "#c9a84c" }} />
            </div>
            {steps.map((step, i) => (
              <ProcessStep key={step.n} step={step} index={i} total={steps.length} progress={processProgress} />
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="automation-pricing" className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div data-still className="text-center mb-14" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
            <motion.p data-still variants={blurUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-4" style={{ color: "#c9a84c" }}>Pricing</motion.p>
            <motion.h2 data-still variants={blurUp} className="font-black text-white mb-3" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(28px,4vw,52px)", letterSpacing: "-0.04em" }}>Simple, honest pricing</motion.h2>
            <motion.p data-still variants={blurUp} className="text-sm max-w-xl mx-auto" style={{ color: "rgba(255,255,255,0.4)" }}>One-off setup fee to get everything built and tested. Then a small monthly retainer so I keep it running smoothly.</motion.p>
            <motion.div data-still variants={blurUp} className="mt-6 inline-flex items-center gap-2.5 px-4 py-2" style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.25)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#c9a84c" }} />
              <span className="text-xs font-bold" style={{ color: "#c9a84c" }}>Every automation starts with a 14-day free trial</span>
            </motion.div>
          </motion.div>

          <motion.div data-still className="grid md:grid-cols-2 gap-6 items-stretch" variants={cardsStagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}>
            {/* Table */}
            <motion.div data-still variants={cardFade} className="flex flex-col" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="px-6 py-5 flex flex-wrap items-start justify-between gap-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div>
                  <h3 className="font-black text-white text-lg" style={{ fontFamily: "var(--font-geist-sans)" }}>Individual Automations</h3>
                  <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>Pick exactly what you need</p>
                </div>
                <Link
                  href="/contact"
                  className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-black tracking-widest uppercase transition-opacity hover:opacity-90"
                  style={{ background: "#c9a84c", color: "#0a0a0a" }}
                >
                  Start Free Trial →
                </Link>
              </div>
              {/* Phones: one row per automation, price on the right */}
              <ul className="sm:hidden flex-1">
                {automations.map((a) => (
                  <li key={a.title} className="px-6 py-5" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[15px] font-semibold text-white leading-snug">{a.title}</span>
                      <span className="flex-shrink-0 text-[15px] font-black whitespace-nowrap" style={{ color: "#c9a84c" }}>£{a.monthly}/mo</span>
                    </div>
                    <div className="mt-1.5 flex items-start justify-between gap-4">
                      <p className="text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,0.4)" }}>{a.description}</p>
                      <span className="flex-shrink-0 text-[12px] whitespace-nowrap" style={{ color: "rgba(255,255,255,0.4)" }}>+ £{a.setup} setup</span>
                    </div>
                  </li>
                ))}
              </ul>
              <table className="hidden sm:table w-full flex-1" style={{ tableLayout: "fixed" }}>
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <th className="text-left px-6 py-3 text-[10px] font-black tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>Automation</th>
                    <th className="text-center px-3 py-3 text-[10px] font-black tracking-widest uppercase w-[68px] sm:w-20" style={{ color: "rgba(255,255,255,0.3)" }}>Setup</th>
                    <th className="text-center px-4 py-3 text-[10px] font-black tracking-widest uppercase w-[84px] sm:w-24" style={{ color: "rgba(255,255,255,0.3)" }}>Monthly</th>
                  </tr>
                </thead>
                <motion.tbody data-still variants={rowStagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
                  {automations.map((a, i) => (
                    <motion.tr data-still key={a.title} variants={rowItem} className="transition-colors duration-200 hover:bg-white/[0.025]" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                      <td className="px-6 py-4 align-top">
                        <div className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.7)" }}>{a.title}</div>
                        <p className="text-xs mt-1 leading-snug" style={{ color: "rgba(255,255,255,0.35)" }}>{a.description}</p>
                      </td>
                      <td className="px-3 py-4 align-top text-center text-sm whitespace-nowrap" style={{ color: "rgba(255,255,255,0.45)" }}>£{a.setup}</td>
                      <td className="px-4 py-4 align-top text-center text-sm font-black whitespace-nowrap" style={{ color: "#c9a84c" }}>£{a.monthly}/mo</td>
                    </motion.tr>
                  ))}
                </motion.tbody>
              </table>
            </motion.div>

            {/* Bundle */}
            <motion.div data-still variants={cardFade} className="p-7 flex flex-col" style={{ background: "#0f0f0f", border: "1px solid rgba(201,168,76,0.4)", boxShadow: "0 8px 40px rgba(201,168,76,0.1)" }}>
              <div className="h-px w-full mb-5" style={{ background: "linear-gradient(90deg, transparent, #c9a84c, transparent)" }} />
              <span className="text-[9px] font-black tracking-[0.25em] uppercase px-2.5 py-1 self-start mb-4" style={{ background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.3)", color: "#c9a84c" }}>Bundle Deal</span>
              <h3 className="font-black text-white text-xl mb-4" style={{ fontFamily: "var(--font-geist-sans)" }}>Full Automation Bundle</h3>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="font-black text-3xl" style={{ color: "#c9a84c", fontFamily: "var(--font-geist-sans)" }}>£{bundleSetup}</span>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>setup</span>
                <span className="text-xs font-bold px-2 py-0.5" style={{ background: "rgba(201,168,76,0.1)", color: "#c9a84c", border: "1px solid rgba(201,168,76,0.2)" }}>Save £{bundleSetupSavings}</span>
              </div>
              <div className="flex items-baseline gap-3 mb-7">
                <span className="font-black text-xl" style={{ color: "rgba(255,255,255,0.7)", fontFamily: "var(--font-geist-sans)" }}>£{bundleMonthly}</span>
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>/ month</span>
                <span className="text-xs font-bold px-2 py-0.5" style={{ background: "rgba(201,168,76,0.1)", color: "#c9a84c", border: "1px solid rgba(201,168,76,0.2)" }}>Save £{bundleMonthlySavings}/mo</span>
              </div>
              <p className="text-[10px] font-black tracking-widest uppercase mb-4" style={{ color: "rgba(255,255,255,0.22)" }}>Includes</p>
              <ul className="flex flex-col gap-3 mb-7 flex-1">
                {bundleIncludes.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0"><path d="M2.5 6L5 8.5L9.5 4" stroke="#c9a84c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <span className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href="/contact" className="block text-center py-3.5 text-sm font-black transition-opacity hover:opacity-90" style={{ background: "#c9a84c", color: "#0a0a0a" }}>Try the Bundle Free →</Link>
            </motion.div>
          </motion.div>
          <p className="text-center text-xs mt-8" style={{ color: "rgba(255,255,255,0.25)" }}>14-day free trial on every automation. After that, rolling monthly — cancel anytime with 30 days notice. No long contracts.</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-2xl mx-auto">
          <motion.div data-still className="text-center mb-12" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
            <motion.p data-still variants={blurUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-3" style={{ color: "#c9a84c" }}>FAQs</motion.p>
            <motion.h2 data-still variants={blurUp} className="font-black text-white mb-3" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(24px,4vw,44px)", letterSpacing: "-0.04em" }}>Common questions</motion.h2>
          </motion.div>
          <motion.div data-still initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease }}>
            <FAQ />
          </motion.div>
        </div>
      </section>

      <HomeFooter />
    </main>
  );
}

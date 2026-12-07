"use client";

import { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import useIsMobile from "@/lib/useIsMobile";

const ease = [0.16, 1, 0.3, 1] as const;
// The page-transition curtain takes about this long to lift, so the hero waits for it.
const ENTER_DELAY = 0.55;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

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
const cardRise: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

// ── Data ──────────────────────────────────────────────────────────────────────

const included = [
  { label: "Free demo first", sub: "See your site before you spend a penny." },
  { label: "Mobile responsive", sub: "Looks sharp on phones, tablets and desktop." },
  { label: "Fast loading", sub: "Optimised so visitors don't bounce." },
  { label: "Contact form", sub: "Customers can reach you 24/7." },
  { label: "SSL certificate", sub: "The padlock — trusted by Google and customers." },
  { label: "Hosting setup", sub: "Everything configured and ready to go live." },
  { label: "You own the site", sub: "Paid in full? It's 100% yours. No lock-in." },
  { label: "Basic on-page SEO", sub: "Set up to be found on Google from day one." },
];

const packages = [
  {
    num: "01", name: "Starter", price: "£299", period: "one-off", featured: false,
    description: "Get online professionally. Perfect for trades with no website yet.",
    features: ["1–3 custom pages", "Mobile responsive design", "Contact form", "Google Maps embed", "Basic on-page SEO", "Domain setup assistance"],
  },
  {
    num: "02", name: "Standard", price: "£599", period: "one-off", featured: true,
    description: "Stand out locally and start winning more enquiries from Google.",
    features: ["Up to 6 custom pages", "Image & work gallery", "SEO setup — titles, meta, structure", "Google Business profile setup", "Social media links", "Blog-ready structure"],
  },
  {
    num: "03", name: "Premium", price: "£999", period: "one-off", featured: false,
    description: "A complete digital presence that generates enquiries around the clock.",
    features: ["6+ fully custom pages", "Blog / news section", "Booking or enquiry system", "Full SEO setup & strategy", "Google Analytics setup", "Performance & speed optimisation"],
  },
];

const addons = [
  {
    name: "Monthly Retainer", price: "From £35/mo", featured: true,
    description: "Hosting, security updates, and regular content changes — all handled for you.",
    features: ["Managed hosting & security", "Unlimited content updates", "Performance monitoring", "Priority support"],
  },
  {
    name: "Google Business Setup", price: "£49 one-off", featured: false,
    description: "Get listed and verified on Google Maps so local customers can find you.",
    features: ["Profile created & verified", "Photos & details added", "Review strategy included", "Linked to your new site"],
  },
  {
    name: "SEO Boost", price: "From £79/mo", featured: false,
    description: "Monthly SEO work to help you climb Google rankings for your most valuable local search terms.",
    features: ["Keyword research", "Monthly content updates", "Backlink building", "Monthly ranking report"],
  },
];

const faqs = [
  { q: "Do I pay anything upfront?", a: "No. I build a free demo of your site first — completely free. You only pay once you've seen it and decided you want to go ahead." },
  { q: "Can I upgrade my package later?", a: "Yes — you can start on Starter and upgrade to Standard or Premium at any point. I'll only charge the difference." },
  { q: "What does the monthly retainer cover?", a: "Hosting, security updates, and any content changes you need. You never have to touch the technical side." },
  { q: "How long does it take to go live?", a: "Most sites are live within 1–2 weeks of you approving the demo." },
  { q: "Do I own the website?", a: "Yes — once paid in full, the site is entirely yours. No lock-in, no ongoing obligation." },
  { q: "What if I only need one small change?", a: "Happy to help. Small one-off changes outside a retainer are quoted individually — usually £25–50 depending on the work." },
];

// ── Components ────────────────────────────────────────────────────────────────

/** Centred section heading: eyebrow fades in, the title rises out from behind a mask. */
function SectionHeading({ eyebrow, title, sub, size = "clamp(28px,4vw,52px)" }: { eyebrow: string; title: string; sub?: string; size?: string }) {
  return (
    <motion.div data-still
      className="text-center mb-12 md:mb-16"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
    >
      <motion.p data-still variants={fadeUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-3" style={{ color: "#c9a84c" }}>{eyebrow}</motion.p>
      <h2 className="font-black text-white overflow-hidden" style={{ fontFamily: "var(--font-geist-sans)", fontSize: size, letterSpacing: "-0.04em", lineHeight: 1.05, paddingBottom: "0.14em" }}>
        <motion.span data-still className="block" variants={line}>{title}</motion.span>
      </h2>
      {sub && <motion.p data-still variants={fadeUp} className="text-sm max-w-lg mx-auto mt-2" style={{ color: "rgba(255,255,255,0.4)" }}>{sub}</motion.p>}
    </motion.div>
  );
}

// Line icons for the "included as standard" list — same order as `included`.
const INCLUDED_ICONS: React.ReactNode[] = [
  // Free demo first — a window with a play mark
  <g key="i1"><rect x="3" y="4.5" width="18" height="15" rx="2" /><path d="M3 8.5h18" /><path d="M10.5 12l4 2.25-4 2.25z" /></g>,
  // Mobile responsive — phone
  <g key="i2"><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></g>,
  // Fast loading — bolt
  <path key="i3" d="M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z" />,
  // Contact form — envelope
  <g key="i4"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 7l8.5 6.5L20.5 7" /></g>,
  // SSL certificate — padlock
  <g key="i5"><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V7.5a3.5 3.5 0 017 0v3" /><path d="M12 14.5v2" /></g>,
  // Hosting setup — server
  <g key="i6"><rect x="3.5" y="4" width="17" height="6.5" rx="1.5" /><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5" /><path d="M7 7.25h.01M7 16.75h.01" /></g>,
  // You own the site — key
  <g key="i7"><circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l2.5 2.5M13.5 10l2 2" /></g>,
  // Basic on-page SEO — magnifier
  <g key="i8"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></g>,
];

/** The "included as standard" list. On desktop a soft gold light follows the cursor across it. */
function IncludedList() {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div data-still
      ref={ref}
      onMouseMove={onMove}
      className="group/list relative grid sm:grid-cols-2 sm:gap-x-12"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
    >
      {/* Cursor light (desktop hover only) */}
      <div
        className="absolute -inset-8 pointer-events-none opacity-0 transition-opacity duration-500 group-hover/list:opacity-100 hidden md:block"
        style={{ background: "radial-gradient(340px circle at calc(var(--mx, 50%) + 32px) calc(var(--my, 50%) + 32px), rgba(201,168,76,0.09), transparent 70%)" }}
        aria-hidden="true"
      />

      {included.map((item, i) => (
        <motion.div data-still
          key={item.label}
          variants={fadeUp}
          className="group relative flex items-start gap-5 py-6 md:py-7"
          style={{ borderTop: "1px solid rgba(255,255,255,0.09)" }}
        >
          {/* Gold line sweeps across the top edge on hover */}
          <span className="absolute left-0 -top-px h-px w-full origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100" style={{ background: "#c9a84c" }} />

          <span
            className="flex-shrink-0 flex items-center justify-center w-11 h-11 transition-[background-color,border-color] duration-300 group-hover:bg-[rgba(201,168,76,0.12)] group-hover:border-[#c9a84c]"
            style={{ border: "1px solid rgba(201,168,76,0.28)" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {INCLUDED_ICONS[i]}
            </svg>
          </span>

          <div className="flex-1 min-w-0">
            <p className="font-black text-white mb-1" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(17px,1.5vw,20px)", letterSpacing: "-0.03em" }}>
              {item.label}
            </p>
            <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{item.sub}</p>
          </div>

          <span className="flex-shrink-0 text-[10px] font-black tracking-[0.25em] pt-1.5 transition-colors duration-300 group-hover:text-[#c9a84c]" style={{ color: "rgba(255,255,255,0.2)" }}>
            {String(i + 1).padStart(2, "0")}
          </span>
        </motion.div>
      ))}
    </motion.div>
  );
}

function PackageCard({ pkg }: { pkg: typeof packages[0] }) {
  return (
    <div
      className="flex flex-col h-full p-6 md:p-7 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(201,168,76,0.16)]"
      style={{
        background: "#0f0f0f",
        border: pkg.featured ? "1px solid #c9a84c" : "1px solid rgba(255,255,255,0.08)",
        boxShadow: pkg.featured ? "0 0 40px rgba(201,168,76,0.1)" : "none",
      }}
    >
      {pkg.featured && <div className="h-px w-full mb-6" style={{ background: "linear-gradient(90deg, transparent, #c9a84c, transparent)" }} />}
      <div className="flex items-center justify-between mb-5">
        <span className="text-[11px] font-bold tracking-[0.3em]" style={{ color: "rgba(201,168,76,0.4)" }}>{pkg.num}</span>
        {pkg.featured && <span className="text-[9px] font-black tracking-[0.2em] uppercase px-2.5 py-1" style={{ background: "#c9a84c", color: "#0a0a0a" }}>Most Popular</span>}
      </div>
      <h3 className="font-black text-white mb-2" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(20px,2.2vw,26px)", letterSpacing: "-0.03em" }}>{pkg.name}</h3>
      <div className="flex items-baseline gap-1.5 mb-4">
        <span className="font-black text-2xl" style={{ color: "#c9a84c", fontFamily: "var(--font-geist-sans)", letterSpacing: "-0.03em" }}>{pkg.price}</span>
        <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>{pkg.period}</span>
      </div>
      <p className="text-[12px] leading-relaxed mb-5" style={{ color: "rgba(255,255,255,0.45)" }}>{pkg.description}</p>

      <ul className="flex flex-col gap-2 mb-6 flex-1">
        {pkg.features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-[12px]" style={{ color: "rgba(255,255,255,0.65)" }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0">
              <path d="M2.5 6L5 8.5L9.5 4" stroke="#c9a84c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {f}
          </li>
        ))}
      </ul>

      <div className="pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <Link href="/contact" className="group relative w-full py-3 text-[12px] font-black text-center overflow-hidden block" style={pkg.featured ? { background: "#c9a84c", color: "#0a0a0a" } : { border: "1px solid rgba(255,255,255,0.15)", color: "white" }}>
          <span className="relative z-10">Get Started →</span>
          {!pkg.featured && <span className="absolute inset-0 -translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" style={{ background: "#c9a84c" }} />}
          {!pkg.featured && <span className="absolute inset-0 z-20 flex items-center justify-center text-[#0a0a0a] font-black text-[12px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-100">Get Started →</span>}
        </Link>
      </div>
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
            <span className="font-bold text-sm leading-snug transition-colors duration-150" style={{ color: open === i ? "#c9a84c" : "rgba(255,255,255,0.8)" }}>{faq.q}</span>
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

export default function ServicesPage() {
  const prefersReduced = useReducedMotion();
  const lite = useIsMobile();
  // Scroll-linked effects are skipped on phones and for reduced-motion users.
  const reduceMotion = prefersReduced || lite;

  // Hero: glows drift at different speeds and the text eases away as you scroll off.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const glowA = useTransform(heroProgress, (p) => (reduceMotion ? 0 : 180 * p));
  const glowB = useTransform(heroProgress, (p) => (reduceMotion ? 0 : -110 * p));
  const heroY = useTransform(heroProgress, (p) => (reduceMotion ? 0 : -60 * p));
  const heroOpacity = useTransform(heroProgress, (p) => (reduceMotion ? 1 : 1 - clamp01((p - 0.4) / 0.5)));

  return (
    <main style={{ background: "#0a0a0a" }}>
      <HomeNav />

      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden pt-36 md:pt-44 pb-24 md:pb-32 px-6" style={{ background: "#0a0a0a" }}>
        <motion.div className="absolute top-[-10%] right-[-8%] w-[600px] h-[600px] rounded-full pointer-events-none" style={{ y: glowA, background: "radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 65%)" }} />
        <motion.div className="absolute bottom-[-5%] left-[-5%] w-[450px] h-[450px] rounded-full pointer-events-none" style={{ y: glowB, background: "radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 65%)" }} />
        <motion.div className="relative max-w-5xl mx-auto text-center" style={{ y: heroY, opacity: heroOpacity }}>
          <motion.div data-still variants={heroStagger} initial="hidden" animate="show">
            <motion.p data-still variants={fadeUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-6" style={{ color: "#c9a84c" }}>Services &amp; Pricing</motion.p>
            <h1 className="font-black text-white mb-7" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(30px,4.8vw,68px)", letterSpacing: "-0.045em", lineHeight: 1.02 }}>
              {[
                { text: "A proper website, handled", gold: false },
                { text: "end to end —", gold: false },
                { text: "for a price that makes sense", gold: true },
              ].map((l) => (
                <span key={l.text} className="block overflow-hidden" style={{ paddingBottom: "0.14em", marginBottom: "-0.14em", textWrap: "balance" }}>
                  <motion.span data-still className="block" variants={prefersReduced ? fadeUp : line} style={l.gold ? { color: "#c9a84c" } : undefined}>{l.text}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p data-still variants={fadeUp} className="text-base md:text-lg leading-relaxed max-w-xl mx-auto mb-9" style={{ color: "rgba(255,255,255,0.5)" }}>
              No templates. No hidden fees. No tech headaches. You see a free demo first — then decide.
            </motion.p>
            <motion.div data-still variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
              <Link href="/contact" className="group inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-black transition-[filter] duration-300 hover:brightness-110" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
                Get a Free Demo
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <a href="#packages" className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold transition-colors duration-200 hover:border-white/30 hover:text-white" style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)" }}>See Packages</a>
            </motion.div>
            <motion.div data-still variants={fadeUp} className="flex flex-wrap items-center justify-center gap-3">
              {["Free demo first", "£0 upfront", "~2 week turnaround", "You own the site"].map((t) => (
                <span key={t} className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)" }}>
                  <span style={{ color: "#c9a84c" }}>✓</span> {t}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Included */}
      <section className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-6xl mx-auto lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
          {/* Heading — stays beside the list on desktop */}
          <motion.div data-still
            className="mb-10 lg:mb-0 lg:sticky lg:top-32 lg:self-start"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.p data-still variants={fadeUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-4" style={{ color: "#c9a84c" }}>Every package includes</motion.p>
            <h2 className="font-black text-white" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(30px,3.8vw,52px)", letterSpacing: "-0.045em", lineHeight: 1.02 }}>
              {["All of this,", "as standard"].map((l) => (
                <span key={l} className="block overflow-hidden" style={{ paddingBottom: "0.14em", marginBottom: "-0.14em" }}>
                  <motion.span data-still className="block" variants={prefersReduced ? fadeUp : line}>{l}</motion.span>
                </span>
              ))}
            </h2>
            <motion.p data-still variants={fadeUp} className="text-sm md:text-base leading-relaxed max-w-xs mt-5" style={{ color: "rgba(255,255,255,0.45)" }}>
              No matter which package you choose, every site comes with these included.
            </motion.p>
          </motion.div>

          <IncludedList />
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", scrollMarginTop: 40 }}>
        <div className="max-w-6xl mx-auto">
          <SectionHeading eyebrow="Packages" title="Choose your package" sub="All packages are one-off payments. Monthly retainer is optional — not required." />
          <motion.div data-still
            className="grid grid-cols-1 md:grid-cols-3 gap-4 md:items-stretch"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14 } } }}
          >
            {packages.map((pkg) => (
              <motion.div data-still key={pkg.name} variants={cardRise} className={pkg.featured ? "md:-my-3" : ""}>
                <PackageCard pkg={pkg} />
              </motion.div>
            ))}
          </motion.div>
          <motion.p data-still className="text-center text-sm mt-10" style={{ color: "rgba(255,255,255,0.35)" }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }}>
            Not sure which package is right for you?{" "}
            <Link href="/contact" className="font-bold hover:opacity-80 transition-opacity" style={{ color: "#c9a84c" }}>Just ask — I&apos;ll recommend the best fit.</Link>
          </motion.p>
        </div>
      </section>

      {/* Add-ons */}
      <section className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-5xl mx-auto">
          <SectionHeading eyebrow="Add-ons" title="Optional extras" sub="Bolt these on to any package to get more out of your new website." />
          <motion.div data-still
            className="grid md:grid-cols-3 gap-4"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
          >
            {addons.map((a) => (
              <motion.div data-still key={a.name} variants={cardRise} className="h-full">
                <div className="h-full p-6 flex flex-col transition-[transform,border-color] duration-500 ease-out hover:-translate-y-1" style={{ background: "#111", border: a.featured ? "1px solid #c9a84c" : "1px solid rgba(255,255,255,0.07)", boxShadow: a.featured ? "0 0 30px rgba(201,168,76,0.08)" : "none" }}>
                  {a.featured && <div className="h-px w-full mb-5" style={{ background: "linear-gradient(90deg, transparent, #c9a84c, transparent)" }} />}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="font-black text-white" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "16px" }}>{a.name}</h3>
                    <span className="font-black whitespace-nowrap text-sm" style={{ color: "#c9a84c" }}>{a.price}</span>
                  </div>
                  <p className="text-sm leading-relaxed mb-5 flex-1" style={{ color: "rgba(255,255,255,0.45)" }}>{a.description}</p>
                  <ul className="space-y-2">
                    {a.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5 text-[12px]" style={{ color: "rgba(255,255,255,0.6)" }}>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0"><path d="M2.5 6L5 8.5L9.5 4" stroke="#c9a84c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-2xl mx-auto">
          <SectionHeading eyebrow="FAQs" title="Pricing questions" sub="Everything you need to know before getting started." size="clamp(24px,4vw,44px)" />
          <motion.div data-still initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease }}>
            <FAQ />
          </motion.div>
        </div>
      </section>

      {/* Guarantee */}
      <section className="py-20 md:py-28 px-6 relative overflow-hidden" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 55% 70% at 50% 50%, rgba(201,168,76,0.08) 0%, transparent 70%)" }} />
        <motion.div data-still
          className="relative max-w-3xl mx-auto text-center"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
        >
          <motion.div data-still variants={fadeUp} className="w-12 h-12 mx-auto mb-7 flex items-center justify-center" style={{ background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.3)" }}>
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none"><path d="M1 7L6 12L17 1" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </motion.div>
          <h2 className="font-black text-white overflow-hidden mb-5" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(32px,5.4vw,72px)", letterSpacing: "-0.045em", lineHeight: 1, paddingBottom: "0.14em" }}>
            <motion.span data-still className="block" variants={prefersReduced ? fadeUp : line}>Zero risk guarantee</motion.span>
          </h2>
          <motion.p data-still variants={fadeUp} className="text-base md:text-lg leading-relaxed max-w-xl mx-auto mb-9" style={{ color: "rgba(255,255,255,0.5)" }}>
            I build a working demo of your site before you spend a penny. If you see it and decide it&apos;s not for you — no invoice, no awkward conversation. You walk away with nothing to lose.
          </motion.p>
          <motion.div data-still variants={fadeUp}>
            <Link href="/contact" className="group inline-flex items-center gap-2.5 px-8 py-4 text-sm font-black transition-[filter] duration-300 hover:brightness-110" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
              Get a Free Demo
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <HomeFooter />
    </main>
  );
}

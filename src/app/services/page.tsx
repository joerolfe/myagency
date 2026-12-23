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
import { PACKAGES, PAYMENT_TERMS, gbp, monthlyLabel } from "@/lib/pricing";
import PackageBuilder from "@/components/PackageBuilder";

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
  { label: "You own your site and data", sub: "Your website, content and data are yours. Premium and Business System software is licensed to you while your monthly plan is paid." },
  { label: "Rolling monthly plan", sub: "No long contract. 30 days' notice to cancel." },
];

type Pkg = {
  num: string;
  name: string;
  price: string;
  from?: boolean;
  monthly: string;
  quote?: string;
  forWho?: string;
  inherits?: string;
  features: { text: string; soon?: boolean }[];
  extra?: string[];
  payment: string;
  note?: string;
};

// Shown in this order. Features are only what each package actually includes.
const packages: Pkg[] = [
  {
    num: "01", name: PACKAGES.businessSystem.name, price: gbp(PACKAGES.businessSystem.upfront), from: true, monthly: monthlyLabel("businessSystem"),
    quote: "Your office, your team and your suppliers in one place.",
    forWho: "For firms with staff and bigger contracts.",
    inherits: "Everything in Premium, plus:",
    features: [
      { text: "Logins for office, engineers and suppliers" },
      { text: "Planner" },
      { text: "Site and project tracking" },
      { text: "Repairs" },
      { text: "Material orders" },
      { text: "Document library with expiry alerts" },
      { text: "Reports" },
    ],
    extra: [
      "Built around how the business works. Features and a fixed price are agreed in writing before work starts.",
      "Monthly fee: hosting, support, fixes, security updates and up to 2 hours of small changes.",
    ],
    payment: PAYMENT_TERMS.businessSystem,
    note: "Need something that isn't listed? We'll give you a fixed price for it before we build it.",
  },
  {
    num: "02", name: PACKAGES.premium.name, price: gbp(PACKAGES.premium.upfront), monthly: monthlyLabel("premium"),
    quote: "Never lose an enquiry or forget a job.",
    forWho: "For sole traders, or an owner plus one.",
    inherits: "Everything in Medium, plus an admin system:",
    features: [
      { text: "Leads, customers and jobs" },
      { text: "Calendar and to-dos" },
      { text: "Quotes and invoices" },
      { text: "2-step verification and backups" },
      { text: "AI booking chatbot", soon: true },
    ],
    extra: ["Monthly fee: hosting, support, fixes and security updates."],
    payment: PAYMENT_TERMS.mediumPremium,
  },
  {
    num: "03", name: PACKAGES.medium.name, price: gbp(PACKAGES.medium.upfront), monthly: monthlyLabel("medium"),
    features: [
      { text: "Up to 6 pages" },
      { text: "Gallery" },
      { text: "Reviews" },
      { text: "SEO" },
      { text: "Google Business Profile" },
      { text: "Hosting" },
      { text: "Small monthly changes" },
    ],
    payment: PAYMENT_TERMS.mediumPremium,
  },
  {
    num: "04", name: PACKAGES.small.name, price: gbp(PACKAGES.small.upfront), monthly: monthlyLabel("small"),
    features: [
      { text: "One page" },
      { text: "Contact form" },
      { text: "Hosting" },
      { text: "One round of changes" },
    ],
    payment: PAYMENT_TERMS.small,
  },
];

// Comparison table: columns follow `packages` (Business System, Premium, Medium, Small).
// true = included, false = not included, a string = shown as written.
type Cell = boolean | string;
const comparison: { group: string; rows: { label: string; cells: [Cell, Cell, Cell, Cell] }[] }[] = [
  {
    group: "Price",
    rows: [
      { label: "Upfront", cells: [`From ${gbp(PACKAGES.businessSystem.upfront)}`, gbp(PACKAGES.premium.upfront), gbp(PACKAGES.medium.upfront), gbp(PACKAGES.small.upfront)] },
      { label: "Monthly", cells: [gbp(PACKAGES.businessSystem.monthly), gbp(PACKAGES.premium.monthly), gbp(PACKAGES.medium.monthly), gbp(PACKAGES.small.monthly)] },
    ],
  },
  {
    group: "Website",
    rows: [
      { label: "Pages", cells: ["Up to 6", "Up to 6", "Up to 6", "1"] },
      { label: "Contact form", cells: [true, true, true, true] },
      { label: "Gallery", cells: [true, true, true, false] },
      { label: "Reviews", cells: [true, true, true, false] },
      { label: "SEO", cells: [true, true, true, false] },
      { label: "Google Business Profile", cells: [true, true, true, false] },
      { label: "Hosting", cells: [true, true, true, true] },
      { label: "Changes", cells: ["Up to 2 hrs a month", "Small monthly", "Small monthly", "One round"] },
    ],
  },
  {
    group: "Admin system",
    rows: [
      { label: "Leads, customers and jobs", cells: [true, true, false, false] },
      { label: "Calendar and to-dos", cells: [true, true, false, false] },
      { label: "Quotes and invoices", cells: [true, true, false, false] },
      { label: "2-step verification and backups", cells: [true, true, false, false] },
      { label: "AI booking chatbot", cells: ["Coming soon", "Coming soon", false, false] },
    ],
  },
  {
    group: "Business system",
    rows: [
      { label: "Logins for office, engineers and suppliers", cells: [true, false, false, false] },
      { label: "Planner", cells: [true, false, false, false] },
      { label: "Site and project tracking", cells: [true, false, false, false] },
      { label: "Repairs", cells: [true, false, false, false] },
      { label: "Material orders", cells: [true, false, false, false] },
      { label: "Document library with expiry alerts", cells: [true, false, false, false] },
      { label: "Reports", cells: [true, false, false, false] },
      { label: "Support, fixes and security updates", cells: [true, true, false, false] },
    ],
  },
];

const paymentTerms = [
  { name: "Small", terms: PAYMENT_TERMS.small },
  { name: "Medium and Premium", terms: PAYMENT_TERMS.mediumPremium },
  { name: "Business System", terms: PAYMENT_TERMS.businessSystem },
  { name: "Monthly plans", terms: PAYMENT_TERMS.monthly },
];

const faqs = [
  { q: "Do I pay anything before I see a demo?", a: "No. I build a free demo first. If you go ahead, you pay in stages for your package: Small is paid in full up front, Medium and Premium are 50% up front and 50% before going live, and Business System is 40% up front, 30% at a working demo and 30% before going live." },
  { q: "Can I upgrade my package later?", a: "Yes. You can start on a smaller package and move up at any point. I'll only charge the difference." },
  { q: "What does the monthly fee cover?", a: "Every plan covers hosting. Medium and Premium also include small monthly changes, and Premium adds support, fixes and security updates. On Business System it covers hosting, support, fixes, security updates and up to 2 hours of small changes a month." },
  { q: "Can I cancel the monthly plan?", a: "Yes. Monthly plans are rolling, so you just give 30 days' notice." },
  { q: "How long does it take to go live?", a: "We agree a go-live date before we start, so you know when to expect it. A Business System depends on what's being built." },
  { q: "Do I own the website?", a: "You own your website, content and data. On Premium and Business System, we own the underlying admin or business system software and license it to you while your monthly plan is paid." },
  { q: "What if I need something that isn't listed?", a: "We'll give you a fixed price for it before we build it." },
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
  // You own your site and data — key
  <g key="i7"><circle cx="8" cy="15.5" r="4" /><path d="M11 12.5l8.5-8.5M16 7.5l2.5 2.5M13.5 10l2 2" /></g>,
  // Rolling monthly plan — calendar
  <g key="i8"><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></g>,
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

const Tick = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" className="flex-shrink-0" aria-hidden="true">
    <path d="M2.5 6L5 8.5L9.5 4" stroke="#c9a84c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SoonTag = () => (
  <span className="ml-2 inline-block align-middle text-[8.5px] font-black tracking-[0.18em] uppercase px-1.5 py-0.5" style={{ border: "1px solid rgba(201,168,76,0.35)", color: "#c9a84c" }}>
    Coming soon
  </span>
);

function PackageCard({ pkg }: { pkg: Pkg }) {
  return (
    <div
      className="flex flex-col h-full p-6 md:p-7 transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1.5 hover:border-[rgba(201,168,76,0.45)] hover:shadow-[0_24px_60px_rgba(201,168,76,0.12)]"
      style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <span className="text-[11px] font-bold tracking-[0.3em] mb-5" style={{ color: "rgba(201,168,76,0.4)" }}>{pkg.num}</span>
      <h3 className="font-black text-white mb-2" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(20px,2vw,25px)", letterSpacing: "-0.03em" }}>{pkg.name}</h3>
      <div className="mb-5">
        {pkg.from && <span className="mr-1.5 text-[12px] font-semibold" style={{ color: "rgba(255,255,255,0.55)" }}>From</span>}
        <span className="font-black text-2xl" style={{ color: "#c9a84c", fontFamily: "var(--font-geist-sans)", letterSpacing: "-0.03em" }}>{pkg.price}</span>
        <span className="ml-1.5 text-[12px] font-semibold whitespace-nowrap" style={{ color: "rgba(255,255,255,0.55)" }}>{pkg.monthly}</span>
      </div>

      {pkg.quote && (
        <p className="text-[14px] font-semibold leading-snug mb-2 text-white" style={{ letterSpacing: "-0.01em" }}>&ldquo;{pkg.quote}&rdquo;</p>
      )}
      {pkg.forWho && <p className="text-[12px] leading-relaxed mb-5" style={{ color: "rgba(255,255,255,0.45)" }}>{pkg.forWho}</p>}

      {pkg.inherits && (
        <p className="text-[10px] font-black tracking-[0.18em] uppercase mb-3" style={{ color: "rgba(255,255,255,0.35)" }}>{pkg.inherits}</p>
      )}
      <ul className="flex flex-col gap-2 mb-6">
        {pkg.features.map((f) => (
          <li key={f.text} className="flex items-start gap-2.5 text-[12.5px] leading-snug" style={{ color: "rgba(255,255,255,0.7)" }}>
            <span className="mt-[3px]"><Tick /></span>
            <span>{f.text}{f.soon && <SoonTag />}</span>
          </li>
        ))}
      </ul>

      {pkg.extra && (
        <div className="flex flex-col gap-2.5 mb-6">
          {pkg.extra.map((t) => (
            <p key={t} className="text-[12px] leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{t}</p>
          ))}
        </div>
      )}

      <div className="mt-auto">
        {pkg.note && (
          <p className="text-[12px] leading-relaxed px-3.5 py-3 mb-5" style={{ background: "rgba(201,168,76,0.06)", borderLeft: "2px solid #c9a84c", color: "rgba(255,255,255,0.7)" }}>
            {pkg.note}
          </p>
        )}
        <div className="pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-[10px] font-black tracking-[0.18em] uppercase mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>Payment</p>
          <p className="text-[12px] leading-snug mb-4" style={{ color: "rgba(255,255,255,0.6)" }}>{pkg.payment}</p>
          <Link href="/contact" className="group relative w-full py-3 text-[12px] font-black text-center overflow-hidden block" style={{ border: "1px solid rgba(255,255,255,0.15)", color: "white" }}>
            <span className="relative z-10">Get Started →</span>
            <span className="absolute inset-0 -translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" style={{ background: "#c9a84c" }} />
            <span className="absolute inset-0 z-20 flex items-center justify-center text-[#0a0a0a] font-black text-[12px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-100">Get Started →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function CellValue({ cell }: { cell: Cell }) {
  if (cell === true) return <span className="inline-flex justify-center" aria-label="Included"><Tick size={14} /></span>;
  if (cell === false) return <span aria-label="Not included" style={{ color: "rgba(255,255,255,0.18)" }}>–</span>;
  return <span className="text-[11.5px] md:text-[12.5px] font-semibold leading-tight" style={{ color: cell === "Coming soon" ? "#c9a84c" : "rgba(255,255,255,0.75)" }}>{cell}</span>;
}

/**
 * The four packages side by side. Desktop: a label column plus four package columns.
 * Phones: each feature's name sits on its own line with the four values in a row beneath it,
 * so the table fits the screen without scrolling sideways.
 */
function ComparisonTable() {
  const cols = "grid grid-cols-4 md:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]";
  return (
    <div style={{ border: "1px solid rgba(255,255,255,0.08)", background: "#0d0d0d" }}>
      {/* Column headings — stay in view while scrolling the table on phones */}
      <div className={`${cols} sticky top-0 md:static z-10`} style={{ background: "#131313", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="hidden md:block px-5 py-4 text-[10px] font-black tracking-[0.25em] uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>Compare</div>
        {packages.map((p) => (
          <div key={p.name} className="px-1 md:px-3 py-3.5 md:py-4 text-center font-black text-white text-[11.5px] md:text-[13px] leading-tight" style={{ fontFamily: "var(--font-geist-sans)" }}>
            {p.name === "Business System" ? <>Business<span className="hidden md:inline"> System</span></> : p.name}
          </div>
        ))}
      </div>
      {comparison.map((g) => (
        <div key={g.group}>
          <p className="px-4 md:px-5 pt-6 pb-2 text-[10px] font-black tracking-[0.25em] uppercase" style={{ color: "#c9a84c" }}>{g.group}</p>
          {g.rows.map((r) => (
            <div key={r.label} className={`${cols} items-center transition-colors duration-150 hover:bg-white/[0.02]`} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="col-span-4 md:col-span-1 px-4 md:px-5 pt-3 md:py-3.5 text-[12.5px] md:text-[13px]" style={{ color: "rgba(255,255,255,0.6)" }}>{r.label}</div>
              {r.cells.map((c, i) => (
                <div key={i} className="px-1 md:px-3 pt-1.5 pb-3 md:py-3.5 text-center">
                  <CellValue cell={c} />
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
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
              No hidden fees. No tech headaches. You see a free demo first — then decide.
            </motion.p>
            <motion.div data-still variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
              <Link href="/contact" className="group inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-black transition-[filter] duration-300 hover:brightness-110" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
                Get a Free Demo
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <a href="#packages" className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold transition-colors duration-200 hover:border-white/30 hover:text-white" style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)" }}>See Packages</a>
            </motion.div>
            <motion.div data-still variants={fadeUp} className="flex flex-wrap items-center justify-center gap-3">
              {["Free demo first", "Fixed prices", "Go-live date agreed before we start", "You own your site and data"].map((t) => (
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
          <SectionHeading eyebrow="Packages" title="Choose your package" sub="A one-off build price, then a rolling monthly plan. Cancel the monthly plan with 30 days' notice." />
          <motion.div data-still
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:items-stretch"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
          >
            {packages.map((pkg) => (
              <motion.div data-still key={pkg.name} variants={cardRise}>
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

      {/* Build your package */}
      <section id="build" className="py-24 md:py-32 px-4 md:px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", scrollMarginTop: 40 }}>
        <div className="max-w-6xl mx-auto">
          <SectionHeading eyebrow="Calculator" title="Build your package" sub="Start with Small, add what you need, and see an estimate as you go." />
          <PackageBuilder />
        </div>
      </section>

      {/* Compare */}
      <section id="compare" className="py-24 md:py-32 px-4 md:px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-5xl mx-auto">
          <SectionHeading eyebrow="Compare" title="What's in each package" />
          <motion.div data-still initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease }}>
            <ComparisonTable />
          </motion.div>
        </div>
      </section>

      {/* Payment terms */}
      <section className="py-24 md:py-32 px-6" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-3xl mx-auto">
          <SectionHeading eyebrow="Payment terms" title="How you pay" size="clamp(24px,4vw,44px)" />
          <motion.ul data-still
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          >
            {paymentTerms.map((t, i) => (
              <motion.li data-still key={t.name} variants={fadeUp} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6 px-6 py-5" style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <span className="font-black text-white text-[15px]" style={{ fontFamily: "var(--font-geist-sans)" }}>{t.name}</span>
                <span className="text-sm sm:text-right" style={{ color: "rgba(255,255,255,0.55)" }}>{t.terms}</span>
              </motion.li>
            ))}
          </motion.ul>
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

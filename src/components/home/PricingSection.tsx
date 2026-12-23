"use client";

import { useRef, useState, useEffect } from "react";
import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { AUTOMATIONS, BUNDLE, BUNDLE_SAVINGS, PACKAGES, gbp, monthlyLabel, upfrontLabel } from "@/lib/pricing";

const ease = [0.16, 1, 0.3, 1] as const;

const blurUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease } },
};

const cardStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

const cardIn: Variants = {
  hidden: { opacity: 0, y: 48, scale: 0.97, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" }, transition: { duration: 1.1, ease } },
};

const listStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.35 } },
};

const featureIn: Variants = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease } },
};

type Pkg = {
  num: string;
  name: string;
  price: string;
  period: string;
  tag: string | null;
  description: string;
  features: string[];
  featured: boolean;
};

// Shown in this order, with no "most popular" style badges.
const websitePackages: Pkg[] = [
  {
    num: "01",
    name: PACKAGES.businessSystem.name,
    price: upfrontLabel("businessSystem"),
    period: monthlyLabel("businessSystem"),
    tag: null,
    description: "“Your office, your team and your suppliers in one place.” For firms with staff and bigger contracts.",
    features: ["Everything in Premium", "Logins for office, engineers and suppliers", "Planner", "Site and project tracking", "Repairs", "Material orders", "Document library with expiry alerts", "Reports"],
    featured: false,
  },
  {
    num: "02",
    name: PACKAGES.premium.name,
    price: upfrontLabel("premium"),
    period: monthlyLabel("premium"),
    tag: null,
    description: "“Never lose an enquiry or forget a job.” For sole traders, or an owner plus one.",
    features: ["Everything in Medium", "Admin system: leads, customers and jobs", "Calendar and to-dos", "Quotes and invoices", "2-step verification and backups", "AI booking chatbot (coming soon)"],
    featured: false,
  },
  {
    num: "03",
    name: PACKAGES.medium.name,
    price: upfrontLabel("medium"),
    period: monthlyLabel("medium"),
    tag: null,
    description: "Up to 6 pages with a gallery, reviews, SEO and your Google Business Profile.",
    features: ["Up to 6 pages", "Gallery", "Reviews", "SEO", "Google Business Profile", "Hosting", "Small monthly changes"],
    featured: false,
  },
  {
    num: "04",
    name: PACKAGES.small.name,
    price: upfrontLabel("small"),
    period: monthlyLabel("small"),
    tag: null,
    description: "One page with a contact form and hosting.",
    features: ["One page", "Contact form", "Hosting", "One round of changes"],
    featured: false,
  },
];

// The bundle sits in the middle and is the one that stands out.
const automationPackages: Pkg[] = [
  {
    num: "01",
    name: AUTOMATIONS[0].title,
    price: gbp(AUTOMATIONS[0].setup),
    period: `+ ${gbp(AUTOMATIONS[0].monthly)}/month`,
    tag: null,
    description: "Customer calls and you can't answer? They instantly get a text so they don't ring a competitor.",
    features: ["Instant text reply", "Custom message", "Works 24/7"],
    featured: false,
  },
  {
    num: "02",
    name: BUNDLE.name,
    price: gbp(BUNDLE.setup),
    period: `+ ${gbp(BUNDLE.monthly)}/month`,
    tag: `Save ${gbp(BUNDLE_SAVINGS.setup)}`,
    description: "All four automations set up together, for less than buying them one by one.",
    features: AUTOMATIONS.map((a) => a.title),
    featured: true,
  },
  {
    num: "03",
    name: AUTOMATIONS[1].title,
    price: gbp(AUTOMATIONS[1].setup),
    period: `+ ${gbp(AUTOMATIONS[1].monthly)}/month`,
    tag: null,
    description: "After every job, your customer automatically gets a text asking for a Google review.",
    features: ["Automatic review requests", "Link ready to tap", "Custom timing"],
    featured: false,
  },
];



// Each card is five rows: header, description, price, features, button.
// On desktop the cards use CSS subgrid, so each row lines up across the whole set.
// The cursor spotlight writes CSS variables straight onto the element: no React
// re-render on mouse move, so it stays at 60fps.
function PkgCard({ pkg }: { pkg: Pkg; href: string }) {
  const gold = "#c9a84c";
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      className="pkg-card group relative row-span-5 grid h-full grid-rows-subgrid gap-y-0 p-7"
      data-featured={pkg.featured || undefined}
      style={{
        background: pkg.featured
          ? "linear-gradient(180deg, rgba(201,168,76,0.07) 0%, rgba(201,168,76,0.015) 40%, #0d0d0d 100%)"
          : "linear-gradient(180deg, #111111 0%, #0c0c0c 100%)",
        border: pkg.featured ? "1px solid rgba(201,168,76,0.5)" : "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Spotlight that follows the cursor */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), rgba(201,168,76,${pkg.featured ? 0.1 : 0.07}), transparent 65%)`,
        }}
      />
      {/* Border glow that follows the cursor (masked to the 1px edge) */}
      <span
        aria-hidden
        className="pkg-edge pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
        style={{
          background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), rgba(201,168,76,0.9), rgba(201,168,76,0.15) 45%, transparent 70%)`,
        }}
      />
      {/* Gold hairline across the top; on the featured card a light sweeps along it */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
        style={{
          background: `linear-gradient(90deg, transparent, ${pkg.featured ? gold : "rgba(201,168,76,0.35)"}, transparent)`,
          opacity: pkg.featured ? 1 : 0.6,
        }}
      >
        {pkg.featured && <span className="pkg-sweep absolute inset-y-0 w-1/3" />}
      </span>

      {/* 1. Header */}
      <div className="relative">
        <div className="mb-6 flex h-6 items-center justify-between">
          <span
            className="text-[11px] font-semibold tracking-[0.3em] tabular-nums transition-colors duration-500 group-hover:text-[#c9a84c]"
            style={{ color: "rgba(201,168,76,0.55)" }}
          >
            {pkg.num}
          </span>
          {pkg.tag && (
            <span
              className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]"
              style={{ background: "rgba(201,168,76,0.12)", color: gold, border: "1px solid rgba(201,168,76,0.35)" }}
            >
              {pkg.tag}
            </span>
          )}
        </div>
        <h3
          className="font-bold leading-tight text-white"
          style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "20px", letterSpacing: "-0.02em" }}
        >
          {pkg.name}
        </h3>
      </div>

      {/* 2. Description */}
      <p
        className="relative pt-3 text-[13px] leading-relaxed transition-colors duration-500 group-hover:text-white/65"
        style={{ color: "rgba(255,255,255,0.5)" }}
      >
        {pkg.description}
      </p>

      {/* 3. Price */}
      <div className="relative mt-6 pt-6">
        {/* Divider that fills with gold on hover */}
        <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
          style={{ background: "linear-gradient(90deg, rgba(201,168,76,0.7), rgba(201,168,76,0))" }}
        />
        <div
          className="whitespace-nowrap font-bold leading-none text-white"
          style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "34px", letterSpacing: "-0.035em" }}
        >
          {pkg.price}
        </div>
        <div className="mt-2 text-[12px] tracking-wide" style={{ color: "rgba(255,255,255,0.4)" }}>
          {pkg.period}
        </div>
      </div>

      {/* 4. Features */}
      <motion.ul
        data-still
        className="relative flex flex-col gap-3 pt-6 pb-8"
        variants={listStagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
      >
        {pkg.features.map((f) => (
          <motion.li
            data-still
            key={f}
            variants={featureIn}
            className="flex items-start gap-3 text-[13px] leading-snug"
            style={{ color: "rgba(255,255,255,0.72)" }}
          >
            <span
              className="mt-[1px] flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full transition-colors duration-500 group-hover:bg-[rgba(201,168,76,0.2)]"
              style={{ background: "rgba(201,168,76,0.12)" }}
            >
              <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6L5 8.5L9.5 4" stroke={gold} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {f}
          </motion.li>
        ))}
      </motion.ul>

      {/* 5. Button: gold wipes in from the left, arrow glides forward */}
      <div className="relative self-end">
        <Link
          href="/contact"
          className={`pkg-btn relative flex w-full items-center justify-center gap-2 overflow-hidden py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] ${
            pkg.featured ? "text-[#0a0a0a]" : "text-white"
          }`}
          style={
            pkg.featured
              ? { background: gold }
              : { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)" }
          }
        >
          {pkg.featured ? (
            <span aria-hidden className="pkg-btn-sheen absolute inset-y-0 -left-1/2 w-1/3" />
          ) : (
            <span
              aria-hidden
              className="pkg-btn-fill absolute inset-0 origin-left scale-x-0"
              style={{ background: gold }}
            />
          )}
          <span className="pkg-btn-label relative z-10">Get Started</span>
          <span aria-hidden className="pkg-btn-arrow relative z-10">→</span>
        </Link>
      </div>
    </div>
  );
}

function MobileCarousel({ items, href, start = 0 }: { items: Pkg[]; href: string; start?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(start);

  // Scroll position that puts card i in the middle of the strip. The strip is
  // position: relative, so each card's offsetLeft is measured from the strip itself.
  const centreOf = (i: number) => {
    const el = ref.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return 0;
    return card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2;
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Open on the starting card, with a sliver of its neighbours showing.
    el.scrollLeft = centreOf(start);

    // The active dot follows whichever card is nearest the middle.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let best = 0;
        for (let i = 0; i < items.length; i++) {
          if (Math.abs(centreOf(i) - el.scrollLeft) < Math.abs(centreOf(best) - el.scrollLeft)) best = i;
        }
        setActive(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, [items.length, start]);

  return (
    <div className="md:hidden">
      <div
        ref={ref}
        className="relative -mx-6 flex items-stretch gap-3 overflow-x-auto px-6 pt-2 pb-4 scrollbar-hide"
        style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
      >
        {items.map((pkg) => (
          <div key={pkg.name} className="grid flex-shrink-0 w-[80vw] max-w-[330px]" style={{ scrollSnapAlign: "center" }}>
            <PkgCard pkg={pkg} href={href} />
          </div>
        ))}
      </div>

      {/* Dots */}
      <div className="flex items-center justify-center mt-1">
        {items.map((item, i) => (
          <button
            key={i}
            aria-label={`Show ${item.name}`}
            onClick={() => ref.current?.scrollTo({ left: centreOf(i), behavior: "smooth" })}
            className="px-1 py-3.5"
          >
            <span
              className="block h-1.5 rounded-full transition-[width,background-color] duration-300"
              style={{
                width: active === i ? 24 : 6,
                background: active === i ? "#c9a84c" : "rgba(255,255,255,0.2)",
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <motion.div data-still
      className="mb-8 md:mb-10"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
    >
      <motion.p data-still variants={blurUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-3" style={{ color: "#c9a84c" }}>{label}</motion.p>
      <motion.h2 data-still
        variants={blurUp}
        className="font-black text-white leading-none"
        style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(32px, 5vw, 60px)", letterSpacing: "-0.04em" }}
      >
        {title}
      </motion.h2>
    </motion.div>
  );
}

export default function PricingSection() {
  return (
    <section id="pricing" className="py-20 md:py-36" style={{ background: "#0a0a0a", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="max-w-6xl mx-auto px-6 md:px-8">

        {/* ── Website packages ── */}
        <div className="mb-20 md:mb-24">
          <SectionHeader label="Packages" title="Website Design" />

          <MobileCarousel items={websitePackages} href="/services" />

          {/* Desktop grid */}
          <motion.div data-still
            className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-5"
            variants={cardStagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
          >
            {websitePackages.map((pkg) => (
              <motion.div data-still key={pkg.name} variants={cardIn} className="row-span-5 grid grid-rows-subgrid gap-y-0">
                <PkgCard pkg={pkg} href="/services" />
              </motion.div>
            ))}
          </motion.div>
          <motion.div data-still
            className="mt-6 md:mt-8 flex justify-center md:justify-end"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
          >
            <Link href="/services" className="group inline-flex items-center gap-2 text-[12px] font-black tracking-[0.15em] uppercase transition-colors duration-200" style={{ color: "rgba(255,255,255,0.35)" }}>
              <span className="group-hover:text-[#c9a84c] transition-colors duration-200">View all website packages</span>
              <span className="inline-block w-6 h-px transition-all duration-300 group-hover:w-10 group-hover:bg-[#c9a84c]" style={{ background: "rgba(255,255,255,0.35)" }} />
            </Link>
          </motion.div>
        </div>

        {/* ── Automations ── */}
        <div>
          <SectionHeader label="Automations" title="AI Systems" />

          <MobileCarousel items={automationPackages} href="/automations" start={1} />

          {/* Desktop grid */}
          <motion.div data-still
            className="hidden md:grid md:grid-cols-3 gap-x-5 gap-y-5"
            variants={cardStagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
          >
            {automationPackages.map((pkg) => (
              <motion.div data-still key={pkg.name} variants={cardIn} className="row-span-5 grid grid-rows-subgrid gap-y-0">
                <PkgCard pkg={pkg} href="/automations" />
              </motion.div>
            ))}
          </motion.div>
          <motion.div data-still
            className="mt-6 md:mt-8 flex justify-center md:justify-end"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
          >
            <Link href="/automations" className="group inline-flex items-center gap-2 text-[12px] font-black tracking-[0.15em] uppercase transition-colors duration-200" style={{ color: "rgba(255,255,255,0.35)" }}>
              <span className="group-hover:text-[#c9a84c] transition-colors duration-200">View all automations</span>
              <span className="inline-block w-6 h-px transition-all duration-300 group-hover:w-10 group-hover:bg-[#c9a84c]" style={{ background: "rgba(255,255,255,0.35)" }} />
            </Link>
          </motion.div>
        </div>

      </div>
    </section>
  );
}

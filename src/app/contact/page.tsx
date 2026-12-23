"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import { normaliseCode, readVisitorCode } from "@/lib/referral";
import { describe, selectionFromQuery, type Selection } from "@/lib/pricing";

const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

const ease = [0.16, 1, 0.3, 1] as const;

// Deliberately quiet motion on this page: short fades, nothing scroll-driven,
// so nothing competes with filling in the form.
const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

const fieldClass =
  "w-full text-[15px] px-4 py-3.5 outline-none text-white placeholder:text-white/25 bg-[#0a0a0a] border border-white/10 " +
  "transition-[border-color,box-shadow] duration-200 hover:border-white/20 focus:border-[#c9a84c] focus:shadow-[0_0_0_3px_rgba(201,168,76,0.12)]";

const trustPoints = [
  "Free mockup — see it before you pay a penny",
  "I reply within 24 hours, usually same day",
  "Based near Burton upon Trent — happy to meet in person",
  "Plain English, no jargon, no hard sell",
];

// ── The questions ───────────────────────────────────────────────────────────

const NEEDS = ["Website", "Automations", "Website + admin system", "Business system", "Not sure"] as const;
// Question 1 takes more than one answer: one kind of build, plus automations if wanted.
const BUILDS = ["Website", "Website + admin system", "Business system"];

/** Applies a tap on question 1: builds replace each other, Automations adds on, "Not sure" stands alone. */
function toggleNeed(current: string[], option: string): string[] {
  if (current.includes(option)) return current.filter((o) => o !== option);
  if (option === "Not sure") return ["Not sure"];
  const rest = current.filter((o) => o !== "Not sure" && !(BUILDS.includes(option) && BUILDS.includes(o)));
  // Keep the order the options are listed in, so the email reads "Website + Automations".
  return NEEDS.filter((o) => [...rest, option].includes(o));
}
const BUSINESS_TYPES = ["Plumbing & heating", "Electrical", "Roofing", "Building", "Garage / mechanic", "Barber / salon", "Cleaning", "Other"];
const TIMELINES = ["ASAP", "Next month", "Just exploring"];
const STEPS = ["What do you need?", "What kind of business?", "When do you want to start?", "Your details", "Anything else?"];

// What a link can preselect: /contact?need=automations, ?need=business-system, or a calculator quote.
function needFromLink(search: string, quote: Selection | null): string[] {
  if (quote) return [quote.admin ? "Website + admin system" : "Website", ...(quote.automations.length ? ["Automations"] : [])];
  const need = new URLSearchParams(search).get("need");
  if (need === "automations") return ["Automations"];
  if (need === "business-system") return ["Business system"];
  if (need === "website") return ["Website"];
  return [];
}

// The page's query string, read without a hydration mismatch (empty on the server).
const noopSubscribe = () => () => {};
const useSearch = () => useSyncExternalStore(noopSubscribe, () => window.location.search, () => "");

const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const looksLikePhone = (v: string) => v.replace(/\D/g, "").length >= 10;

/** One answer on a tap-to-answer screen. */
function Option({ label, selected, onPick, multi = false }: { label: string; selected: boolean; onPick: () => void; multi?: boolean }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={selected}
      className="group w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold transition-[background-color,border-color,color] duration-200 hover:border-white/30 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]"
      style={{
        background: selected ? "#c9a84c" : "transparent",
        color: selected ? "#0a0a0a" : "rgba(255,255,255,0.85)",
        border: selected ? "1px solid #c9a84c" : "1px solid rgba(255,255,255,0.14)",
      }}
    >
      {label}
      {multi ? (
        // Tick box: this answer can be combined with others
        <span aria-hidden="true" className="flex-shrink-0 w-5 h-5 flex items-center justify-center" style={{ border: `1px solid ${selected ? "#0a0a0a" : "rgba(255,255,255,0.3)"}` }}>
          {selected && (
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6L5 8.5L9.5 4" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
        </span>
      ) : (
        <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" style={{ color: selected ? "#0a0a0a" : "rgba(255,255,255,0.3)" }}>→</span>
      )}
    </button>
  );
}

function Field({ label, name, value, onChange, type = "text", placeholder, autoComplete, required = false, invalid = false, inputMode }: {
  label: string; name: string; value: string; onChange: (v: string) => void; type?: string; placeholder: string;
  autoComplete?: string; required?: boolean; invalid?: boolean; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: invalid ? "#ef4444" : "rgba(255,255,255,0.45)" }}>
        {label}{required && <span className="ml-1" style={{ color: "#c9a84c" }}>*</span>}
      </label>
      <input
        id={`f-${name}`}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        className={fieldClass}
        style={invalid ? { borderColor: "#ef4444" } : undefined}
      />
    </div>
  );
}

function TrustList() {
  return (
    <ul className="space-y-3">
      {trustPoints.map((pt) => (
        <li key={pt} className="flex items-start gap-3 text-sm leading-snug" style={{ color: "rgba(255,255,255,0.55)" }}>
          <svg width="14" height="12" viewBox="0 0 14 12" fill="none" className="flex-shrink-0 mt-1">
            <path d="M1 6L5 10L13 2" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {pt}
        </li>
      ))}
    </ul>
  );
}

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [step, setStep] = useState(0);

  // A calculator quote or a ?need= link can arrive with the first answer already chosen.
  const search = useSearch();
  const quote = selectionFromQuery(search);
  const linkedNeed = needFromLink(search, quote);

  const [needPicked, setNeedPicked] = useState<string[] | null>(null);
  const need = needPicked ?? linkedNeed;
  const [businessType, setBusinessType] = useState<string | null>(null);
  const [businessOther, setBusinessOther] = useState("");
  const [timeline, setTimeline] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  // Visitors who came through someone's ?ref= link find the code already filled in.
  const [referral, setReferral] = useState(() => (typeof window === "undefined" ? "" : readVisitorCode() ?? ""));
  // Spam trap: hidden from people, so only bots tick it.
  const [botcheck, setBotcheck] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Move keyboard and screen-reader focus to each new question (not on first load).
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);
  const go = (to: number) => {
    moved.current = true;
    setErrors([]);
    setStep(Math.max(0, Math.min(STEPS.length - 1, to)));
  };

  // Arriving from the calculator or a "talk to me" link: on phones the form sits below the intro, so go straight to it.
  useEffect(() => {
    if (linkedNeed.length && window.matchMedia("(max-width: 767px)").matches) {
      document.getElementById("enquiry")?.scrollIntoView({ block: "start" });
    }
  }, [linkedNeed.length]);

  const businessAnswer = businessType === "Other" ? (businessOther.trim() ? `Other: ${businessOther.trim()}` : "Other") : businessType;

  function detailsErrors() {
    const e: string[] = [];
    if (!name.trim()) e.push("name");
    if (!businessName.trim()) e.push("businessName");
    const p = phone.trim(), m = email.trim();
    if (!p && !m) e.push("contact");
    if (p && !looksLikePhone(p)) e.push("phone");
    if (m && !looksLikeEmail(m)) e.push("email");
    return e;
  }

  async function send() {
    if (botcheck) {
      // A bot filled the hidden box: look successful, send nothing.
      setStatus("success");
      return;
    }
    setStatus("loading");
    const referralCode = normaliseCode(referral);
    const referralTyped = referral.trim();
    const payload: Record<string, unknown> = {
      access_key: WEB3FORMS_KEY,
      subject: `New enquiry from ${name.trim()}${referralTyped ? " (referred)" : ""} — Rolfe Brand Scaling`,
      name: name.trim(),
      "Business Name": businessName.trim(),
      phone: phone.trim() || "Not provided",
      "Needs": need.length ? need.join(" + ") : "Not specified",
      "Business Type": businessAnswer ?? "Not specified",
      "Wants To Start": timeline ?? "Not specified",
      "Estimate": quote ? describe(quote).join("\n") : "None",
      // An unrecognisable code is still passed on as typed, so a referral is never lost.
      "Referral Code": referralCode ?? (referralTyped || "None"),
      message: message.trim() || "(none)",
    };
    // Web3Forms uses `email` as the reply-to address, so it's only sent when given.
    if (email.trim()) payload.email = email.trim();
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setStatus(json.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1 && !businessType) return setErrors(["businessType"]);
    if (step === 3) {
      const errs = detailsErrors();
      if (errs.length) return setErrors(errs);
    }
    if (step < STEPS.length - 1) {
      // Choice screens need an answer before Enter moves on.
      if ((step === 0 && !need.length) || (step === 2 && !timeline)) return;
      return go(step + 1);
    }
    send();
  }

  // Tapping an answer moves straight on. ("Other" waits for the business type to be typed.)
  const pick = (setter: (v: string) => void, value: string, advance = true) => {
    setter(value);
    if (advance) go(step + 1);
  };

  const progress = (step + 1) / STEPS.length;
  const answered = [need.length > 0, businessType, timeline][step];

  return (
    <main style={{ background: "#0a0a0a", position: "relative" }}>
      {/* Background: one soft gold wash, kept still */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "70vh", background: "radial-gradient(ellipse 70% 60% at 30% 0%, rgba(201,168,76,0.13) 0%, transparent 70%)" }} />
      </div>

      <HomeNav />

      <section className="relative px-6 pt-32 md:pt-40 pb-20 md:pb-28" style={{ zIndex: 1 }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-12 md:gap-16 lg:gap-24 items-start">

          {/* Left: who you're talking to. Stays in view beside the form on desktop. */}
          <motion.div data-still className="md:sticky md:top-28" variants={stagger} initial="hidden" animate="show">
            <motion.p data-still variants={fadeUp} className="text-[10px] font-black tracking-[0.4em] uppercase mb-5" style={{ color: "#c9a84c" }}>Get in Touch</motion.p>
            <motion.h1 data-still variants={fadeUp} className="font-black text-white mb-5" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(34px,4.4vw,60px)", letterSpacing: "-0.04em", lineHeight: 1.02 }}>
              Ready to get your business{" "}<span style={{ color: "#c9a84c" }}>online properly?</span>
            </motion.h1>
            <motion.p data-still variants={fadeUp} className="text-base leading-relaxed max-w-md mb-8" style={{ color: "rgba(255,255,255,0.5)" }}>
              Drop me a message and I&apos;ll come back to you the same day. No pressure, no commitment — just a conversation about what you need.
            </motion.p>

            {/* Joe */}
            <motion.div data-still variants={fadeUp} className="flex items-center gap-4 mb-8">
              <div className="relative flex-shrink-0">
                <div className="w-14 h-14 overflow-hidden" style={{ border: "1px solid rgba(201,168,76,0.3)" }}>
                  <Image src="/joe.png" alt="Joseph Rolfe" width={56} height={56} className="w-full h-full object-cover object-[center_22%]" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full" style={{ background: "#22c55e", border: "2px solid #0a0a0a" }} />
              </div>
              <div>
                <p className="font-black text-white text-sm" style={{ fontFamily: "var(--font-geist-sans)" }}>Joseph Rolfe</p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Replies same day · Burton upon Trent</p>
              </div>
            </motion.div>

            {/* Prefer to talk? */}
            <motion.div data-still variants={fadeUp}>
              <p className="text-[11px] font-black tracking-[0.15em] uppercase mb-3" style={{ color: "rgba(255,255,255,0.4)" }}>Prefer to talk?</p>
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3">
                <a href="tel:07857859135" className="flex items-center justify-center gap-3 px-6 py-3.5 text-sm font-bold transition-colors duration-200 hover:border-white/30 hover:text-white" style={{ border: "1px solid rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.75)" }}>
                  <svg width="15" height="15" viewBox="0 0 14 14" fill="none"><path d="M12.5 9.8l-2-1.5a1 1 0 00-1.2.1l-.9.9a7.2 7.2 0 01-3.7-3.7l.9-.9a1 1 0 00.1-1.2L4.2 1.5A1 1 0 003 1.1L1.5 2a1 1 0 00-.5.9C1 9 5 13 12.1 13a1 1 0 00.9-.5l.9-1.5a1 1 0 00-.4-1.2z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
                  07857 859135
                </a>
                <a href="https://wa.me/447857859135?text=Hi%20Joseph%2C%20I%27d%20like%20to%20find%20out%20more%20about%20getting%20a%20website." target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 px-6 py-3.5 text-sm font-bold transition-colors duration-200 hover:border-[#c9a84c] hover:text-[#c9a84c]" style={{ border: "1px solid rgba(201,168,76,0.45)", color: "rgba(255,255,255,0.75)" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp me
                </a>
              </div>
            </motion.div>

            {/* Reassurance — beside the form on desktop, below it on mobile */}
            <motion.div data-still variants={fadeUp} className="hidden md:block mt-10 pt-8" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <TrustList />
            </motion.div>
          </motion.div>

          {/* Right: the form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.65 }}
          >
          <AnimatePresence mode="wait">
            {status === "success" ? (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease }} className="px-8 py-16 flex flex-col items-center text-center" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 300, damping: 20 }} className="w-16 h-16 flex items-center justify-center mb-6" style={{ background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.3)" }}>
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none"><path d="M1 10L9 18L23 2" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </motion.div>
                <h2 className="font-black text-white text-2xl mb-3" style={{ fontFamily: "var(--font-geist-sans)", letterSpacing: "-0.03em" }}>Message sent!</h2>
                <p className="text-sm leading-relaxed max-w-xs mb-8" style={{ color: "rgba(255,255,255,0.45)" }}>Thanks for reaching out. I&apos;ll be back to you within 24 hours — usually much sooner.</p>
                <div className="flex items-center gap-4 text-sm font-bold">
                  <Link href="/" className="transition-colors hover:opacity-80" style={{ color: "rgba(255,255,255,0.6)" }}>← Back to homepage</Link>
                  <span style={{ color: "rgba(255,255,255,0.15)" }}>|</span>
                  <Link href="/#work" className="transition-colors hover:opacity-80" style={{ color: "#c9a84c" }}>See our work →</Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" id="enquiry" initial={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)", scrollMarginTop: 84 }}>
                <div className="px-6 sm:px-8 pt-6 sm:pt-7 pb-5">
                  <div className="flex items-center justify-between gap-4 min-h-[36px]">
                    {step > 0 ? (
                      <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-2 -ml-2 px-2 py-1.5 text-[12px] font-black tracking-[0.12em] uppercase transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a84c]" style={{ color: "rgba(255,255,255,0.5)" }}>
                        <span aria-hidden="true">←</span> Back
                      </button>
                    ) : (
                      <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Five quick questions. 24hr reply guaranteed.</p>
                    )}
                    <p className="text-[11px] font-bold tracking-wide whitespace-nowrap" style={{ color: "rgba(255,255,255,0.4)" }}>
                      Step {step + 1} of {STEPS.length}
                    </p>
                  </div>
                </div>
                {/* Progress */}
                <div className="h-[3px] w-full" style={{ background: "rgba(255,255,255,0.08)" }} role="progressbar" aria-label="Form progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
                  <div className="h-full origin-left transition-transform duration-500 ease-out" style={{ background: "#c9a84c", transform: `scaleX(${progress})` }} />
                </div>

                {quote && (
                  <div className="mx-6 sm:mx-8 mt-6 px-4 py-3.5" style={{ background: "rgba(201,168,76,0.06)", borderLeft: "2px solid #c9a84c" }}>
                    <div className="flex items-baseline justify-between gap-3 mb-1.5">
                      <p className="text-[10px] font-black tracking-[0.25em] uppercase" style={{ color: "#c9a84c" }}>Your estimate</p>
                      <Link href="/services#build" className="text-[11px] font-bold underline-offset-2 hover:underline" style={{ color: "rgba(255,255,255,0.5)" }}>Change</Link>
                    </div>
                    <ul className="space-y-0.5 text-[12.5px] leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
                      {describe(quote).map((l) => <li key={l}>{l}</li>)}
                    </ul>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="px-6 sm:px-8 pt-7 pb-8">
                  {/* Spam trap — invisible to people and skipped by keyboards and screen readers */}
                  <div aria-hidden="true" className="absolute w-px h-px overflow-hidden" style={{ left: -9999 }}>
                    <label>Leave this box empty<input type="checkbox" name="botcheck" tabIndex={-1} checked={botcheck} onChange={(e) => setBotcheck(e.target.checked)} /></label>
                  </div>

                  <h2 ref={headingRef} tabIndex={-1} className="font-black text-white mb-6 outline-none" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(22px,2.4vw,28px)", letterSpacing: "-0.03em", lineHeight: 1.1 }}>
                    {STEPS[step]}
                  </h2>

                  {/* Each question swaps in at once with a short fade, so the heading and answers always match. */}
                  <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22, ease }}>
                      {step === 0 && (
                        <div className="flex flex-col gap-2.5">
                          <p className="-mt-3 mb-2 text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>Choose all that apply, e.g. a website and automations.</p>
                          {NEEDS.map((o) => <Option key={o} multi label={o} selected={need.includes(o)} onPick={() => setNeedPicked(toggleNeed(need, o))} />)}
                        </div>
                      )}

                      {step === 1 && (
                        <div>
                          <div className="grid sm:grid-cols-2 gap-2.5">
                            {BUSINESS_TYPES.map((o) => <Option key={o} label={o} selected={businessType === o} onPick={() => pick(setBusinessType, o, o !== "Other")} />)}
                          </div>
                          {businessType === "Other" && (
                            <div className="mt-5">
                              <Field label="What kind of business?" name="businessOther" value={businessOther} onChange={setBusinessOther} placeholder="e.g. Landscaping" />
                            </div>
                          )}
                          {errors.includes("businessType") && <p className="mt-3 text-sm" style={{ color: "#ef4444" }} role="alert">Please choose one.</p>}
                        </div>
                      )}

                      {step === 2 && (
                        <div className="flex flex-col gap-2.5">
                          {TIMELINES.map((o) => <Option key={o} label={o} selected={timeline === o} onPick={() => pick(setTimeline, o)} />)}
                        </div>
                      )}

                      {step === 3 && (
                        <div className="space-y-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <Field label="Your name" name="name" value={name} onChange={setName} placeholder="Joe Smith" autoComplete="name" required invalid={errors.includes("name")} />
                            <Field label="Business name" name="businessName" value={businessName} onChange={setBusinessName} placeholder="Smith's Plumbing" autoComplete="organization" required invalid={errors.includes("businessName")} />
                          </div>
                          <p className="text-[12.5px] pt-1" style={{ color: errors.includes("contact") ? "#ef4444" : "rgba(255,255,255,0.45)" }}>
                            How should I get back to you? Give a phone number, an email, or both.
                          </p>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <Field label="Phone" name="phone" type="tel" inputMode="tel" value={phone} onChange={setPhone} placeholder="07700 000 000" autoComplete="tel" invalid={errors.includes("phone") || errors.includes("contact")} />
                            <Field label="Email" name="email" type="email" inputMode="email" value={email} onChange={setEmail} placeholder="joe@example.com" autoComplete="email" invalid={errors.includes("email") || errors.includes("contact")} />
                          </div>
                          {errors.length > 0 && (
                            <p className="text-sm" style={{ color: "#ef4444" }} role="alert">
                              {errors.includes("name") || errors.includes("businessName") ? "Please add your name and business name. " : ""}
                              {errors.includes("contact") ? "Please add a phone number or an email. " : ""}
                              {errors.includes("phone") ? "That phone number looks too short. " : ""}
                              {errors.includes("email") ? "That email doesn't look right. " : ""}
                            </p>
                          )}
                        </div>
                      )}

                      {step === 4 && (
                        <div className="space-y-5">
                          <div>
                            <label htmlFor="f-message" className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.45)" }}>
                              Anything you&apos;d like me to know? (optional)
                            </label>
                            <textarea id="f-message" name="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="What does your business do? What would you like help with?" className={`${fieldClass} resize-none`} />
                          </div>
                          <div>
                            <label htmlFor="f-referral" className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.45)" }}>
                              Referral code (optional)
                            </label>
                            <input id="f-referral" name="referralCode" type="text" value={referral} onChange={(e) => setReferral(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="If someone referred you" className={fieldClass} />
                          </div>
                          {status === "error" && (
                            <p className="text-sm" style={{ color: "#ef4444" }} role="alert">
                              Something went wrong. Try again or{" "}
                              <a href="https://wa.me/447857859135" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">WhatsApp me directly</a>.
                            </p>
                          )}
                        </div>
                      )}
                  </motion.div>

                  {/* Next / Send. Choice screens show Next once answered, e.g. after going back. */}
                  {(step >= 3 || (step === 1 && businessType === "Other") || answered) && (
                    <button type="submit" disabled={status === "loading"} className="group mt-7 w-full py-4 text-sm font-black tracking-wide transition-[filter,opacity] duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
                      {status === "loading" ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          Sending…
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center gap-2">
                          {step === STEPS.length - 1 ? "Send Message" : "Next"}
                          <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </span>
                      )}
                    </button>
                  )}

                  {step === STEPS.length - 1 && (
                    <div className="text-center space-y-1 pt-5">
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>No spam. No commitment. Just a friendly chat about your business.</p>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                        By sending this, you agree to be contacted about your enquiry. See our{" "}
                        <Link href="/privacy" className="underline underline-offset-2 hover:opacity-80" style={{ color: "rgba(255,255,255,0.4)" }}>Privacy Policy</Link>.
                      </p>
                    </div>
                  )}
                </form>
              </motion.div>
            )}
          </AnimatePresence>

            {/* Reassurance on mobile, after the form */}
            <div className="md:hidden mt-8">
              <TrustList />
            </div>
          </motion.div>
        </div>
      </section>

      <HomeFooter />
    </main>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import { normaliseCode, readVisitorCode } from "@/lib/referral";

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

// Required text fields, counted toward the form's progress bar.
const REQUIRED_TEXT_FIELDS = ["name", "businessName", "email", "message"];

const fieldClass =
  "w-full text-sm px-4 py-3 outline-none text-white placeholder:text-white/25 bg-[#0a0a0a] border border-white/10 " +
  "transition-[border-color,box-shadow] duration-200 hover:border-white/20 focus:border-[#c9a84c] focus:shadow-[0_0_0_3px_rgba(201,168,76,0.12)]";

const toggleClass =
  "px-4 py-2.5 text-[11px] font-black tracking-wide uppercase transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.96]";

const trustPoints = [
  "Free mockup — see it before you pay a penny",
  "I reply within 24 hours, usually same day",
  "Based near Burton upon Trent — happy to meet in person",
  "Plain English, no jargon, no hard sell",
];

function ToggleGroup({ label, name, options, value, onChange, required, showError }: {
  label: string; name: string; options: string[]; value: string | null;
  onChange: (v: string) => void; required?: boolean; showError?: boolean;
}) {
  const invalid = required && showError && !value;
  return (
    <div id={`field-${name}`}>
      <label className="block text-[11px] font-black tracking-[0.15em] uppercase mb-3" style={{ color: invalid ? "#ef4444" : "rgba(255,255,255,0.4)" }}>
        {label}{required && <span className="ml-1" style={{ color: "#c9a84c" }}>*</span>}
        {invalid && <span className="ml-2 normal-case tracking-normal font-bold">Please choose one</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button key={opt} type="button" onClick={() => onChange(value === opt ? "" : opt)}
            className={toggleClass}
            style={{
              background: value === opt ? "#c9a84c" : "transparent",
              color: value === opt ? "#0a0a0a" : "rgba(255,255,255,0.55)",
              border: value === opt ? "1px solid #c9a84c" : "1px solid rgba(255,255,255,0.14)",
            }}
          >
            {opt}
          </button>
        ))}
      </div>
      <input type="hidden" name={name} value={value ?? ""} />
    </div>
  );
}

function MultiToggleGroup({ label, name, options, values, onChange, exclusiveOption }: {
  label: string; name: string; options: string[]; values: string[];
  onChange: (v: string[]) => void; exclusiveOption?: string;
}) {
  const toggle = (opt: string) => {
    if (opt === exclusiveOption) {
      // Picking the exclusive option ("Not sure yet") clears everything else —
      // clicking it again while it's the only one selected clears it too.
      onChange(values.includes(opt) && values.length === 1 ? [] : [opt]);
      return;
    }
    // Picking any other option drops the exclusive one, then toggles normally.
    const rest = values.filter((v) => v !== exclusiveOption);
    onChange(rest.includes(opt) ? rest.filter((v) => v !== opt) : [...rest, opt]);
  };
  return (
    <div>
      <label className="block text-[11px] font-black tracking-[0.15em] uppercase mb-3" style={{ color: "rgba(255,255,255,0.4)" }}>
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button key={opt} type="button" onClick={() => toggle(opt)}
            className={toggleClass}
            style={{
              background: values.includes(opt) ? "#c9a84c" : "transparent",
              color: values.includes(opt) ? "#0a0a0a" : "rgba(255,255,255,0.55)",
              border: values.includes(opt) ? "1px solid #c9a84c" : "1px solid rgba(255,255,255,0.14)",
            }}
          >
            {opt}
          </button>
        ))}
      </div>
      <input type="hidden" name={name} value={values.join(", ")} />
    </div>
  );
}

function InputField({ label, name, type = "text", placeholder, required = false, autoComplete }: {
  label: string; name: string; type?: string; placeholder: string; required?: boolean; autoComplete?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>
        {label}{required && <span className="ml-1" style={{ color: "#c9a84c" }}>*</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={fieldClass}
      />
    </div>
  );
}

/** Small numbered divider that splits the form into three easy steps. */
function FormStep({ n, title }: { n: string; title: string }) {
  return (
    <div className="flex items-center gap-3 pt-1">
      <span className="text-[11px] font-black tracking-[0.2em]" style={{ color: "#c9a84c" }}>{n}</span>
      <span className="text-[11px] font-black tracking-[0.2em] uppercase text-white">{title}</span>
      <span className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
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
  const [hasWebsite, setHasWebsite] = useState<string | null>(null);
  const [service, setService] = useState<string | null>(null);
  const [budget, setBudget] = useState<string | null>(null);
  const [pkg, setPkg] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<string | null>(null);
  const [automationsWanted, setAutomationsWanted] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const wantsAutomations = service === "Automations" || service === "Both";
  const wantsWebsite = service === "Website" || service === "Both";

  // Progress: how many of the required details are filled in so far.
  const formRef = useRef<HTMLFormElement>(null);

  // Referral: visitors who came through someone's ?ref= link find the code already filled in.
  const referralRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const code = readVisitorCode();
    if (code && referralRef.current && !referralRef.current.value) referralRef.current.value = code;
  }, []);

  const [textFilled, setTextFilled] = useState(0);
  const recount = () => {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    setTextFilled(REQUIRED_TEXT_FIELDS.filter((k) => String(data.get(k) ?? "").trim()).length);
  };
  const choicesMade = [service, hasWebsite, budget, timeline].filter(Boolean).length;
  const totalRequired = REQUIRED_TEXT_FIELDS.length + 4;
  const done = textFilled + choicesMade;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const firstMissing = [
      ["service", service],
      ["hasWebsite", hasWebsite],
      ["budget", budget],
      ["timeline", timeline],
    ].find(([, value]) => !value);
    if (firstMissing) {
      setShowErrors(true);
      document.getElementById(`field-${firstMissing[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setStatus("loading");
    const data = new FormData(e.currentTarget);
    const referralCode = normaliseCode(String(data.get("referralCode") ?? ""));
    const referralTyped = String(data.get("referralCode") ?? "").trim();
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `New enquiry from ${data.get("name")}${referralTyped ? " (referred)" : ""} — Rolfe Brand Scaling`,
          name: data.get("name"),
          "Business Name": data.get("businessName"),
          email: data.get("email"),
          phone: data.get("phone") || "Not provided",
          "Interested In": data.get("service") || "Not specified",
          "Package": data.get("package") || "N/A",
          "Automations Wanted": data.get("automationsWanted") || "N/A",
          "Has Website": data.get("hasWebsite") || "Not specified",
          "Website URL": data.get("websiteUrl") || "N/A",
          "Budget": data.get("budget") || "Not specified",
          "Timeline": data.get("timeline") || "Not specified",
          "Source": data.get("source") || "Not specified",
          // An unrecognisable code is still passed on as typed, so a referral is never lost.
          "Referral Code": referralCode ?? (referralTyped || "None"),
          message: data.get("message"),
        }),
      });
      const json = await res.json();
      setStatus(json.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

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
              <motion.div key="form" initial={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}>
                <div className="px-6 sm:px-8 pt-7 sm:pt-8 pb-6">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-black text-white text-xl mb-1" style={{ fontFamily: "var(--font-geist-sans)", letterSpacing: "-0.03em" }}>Send a message</h2>
                      <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Takes less than 2 minutes. 24hr reply guaranteed.</p>
                    </div>
                    <p className="text-[11px] font-bold tracking-wide whitespace-nowrap transition-colors duration-300" style={{ color: done === totalRequired ? "#c9a84c" : "rgba(255,255,255,0.35)" }} aria-live="polite">
                      {done === totalRequired ? "Ready to send" : `${done} of ${totalRequired}`}
                    </p>
                  </div>
                </div>
                {/* Progress: fills as the required details are completed */}
                <div className="h-px w-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                  <div className="h-px origin-left transition-transform duration-500 ease-out" style={{ background: "#c9a84c", transform: `scaleX(${done / totalRequired})` }} />
                </div>

                <form ref={formRef} onSubmit={handleSubmit} onInput={recount} className="px-6 sm:px-8 py-7 space-y-6">
                  <FormStep n="01" title="About you" />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <InputField label="Your Name" name="name" placeholder="Joe Smith" required autoComplete="name" />
                    <InputField label="Business Name" name="businessName" placeholder="Smith's Plumbing" required autoComplete="organization" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <InputField label="Email" name="email" type="email" placeholder="joe@example.com" required autoComplete="email" />
                    <InputField label="Phone (optional)" name="phone" type="tel" placeholder="07700 000 000" autoComplete="tel" />
                  </div>

                  <FormStep n="02" title="What you need" />
                  <ToggleGroup label="What are you interested in?" name="service" required showError={showErrors} options={["Website", "Automations", "Both"]} value={service} onChange={setService} />

                  <AnimatePresence>
                    {wantsWebsite && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }} className="overflow-hidden">
                        <ToggleGroup
                          label="Which package?"
                          name="package"
                          options={["Business System (from £2,500)", "Premium (£1,350)", "Medium (£750)", "Small (£300)", "Not sure yet"]}
                          value={pkg}
                          onChange={setPkg}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {wantsAutomations && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }} className="overflow-hidden">
                        <MultiToggleGroup
                          label="Which automation(s) are you after?"
                          name="automationsWanted"
                          options={["Automation Bundle", "Missed Call Text-Back", "Google Review Requests", "Lead Follow-Up", "Appointment Reminders", "Quote and Invoice Chaser (coming soon)", "AI Phone Receptionist (coming soon)", "Not sure yet"]}
                          values={automationsWanted}
                          onChange={setAutomationsWanted}
                          exclusiveOption="Not sure yet"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <ToggleGroup label="Do you have a website?" name="hasWebsite" required showError={showErrors} options={["Yes", "No"]} value={hasWebsite} onChange={setHasWebsite} />

                  <AnimatePresence>
                    {hasWebsite === "Yes" && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }} className="overflow-hidden">
                        <InputField label="Your website URL" name="websiteUrl" type="url" placeholder="https://yoursite.co.uk" autoComplete="url" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <FormStep n="03" title="Your project" />
                  <ToggleGroup label="Budget" name="budget" required showError={showErrors} options={["Under £750", "£750–£1,350", "£1,350–£2,500", "£2,500+"]} value={budget} onChange={setBudget} />
                  <ToggleGroup label="When do you want to get started?" name="timeline" required showError={showErrors} options={["ASAP", "Next month", "Just exploring"]} value={timeline} onChange={setTimeline} />
                  <ToggleGroup label="How did you hear about me?" name="source" options={["Google", "Instagram", "Word of mouth", "Other"]} value={source} onChange={setSource} />

                  <div>
                    <label htmlFor="referralCode" className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>
                      Referral code (optional)
                    </label>
                    <input
                      ref={referralRef}
                      id="referralCode"
                      name="referralCode"
                      type="text"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="If someone referred you"
                      className={fieldClass}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>
                      Tell me about your business <span style={{ color: "#c9a84c" }}>*</span>
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={4}
                      placeholder="What does your business do? What would you like the site to help with?"
                      className={`${fieldClass} resize-none`}
                    />
                  </div>

                  {status === "error" && (
                    <p className="text-sm" style={{ color: "#ef4444" }}>
                      Something went wrong. Try again or{" "}
                      <a href="https://wa.me/447857859135" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">
                        WhatsApp me directly
                      </a>.
                    </p>
                  )}

                  <button type="submit" disabled={status === "loading"} className="group w-full py-4 text-sm font-black tracking-wide transition-[filter,opacity] duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed" style={{ background: "#c9a84c", color: "#0a0a0a" }}>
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
                        Send Message
                        <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                      </span>
                    )}
                  </button>

                  <div className="text-center space-y-1 pb-1">
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>No spam. No commitment. Just a friendly chat about your business.</p>
                    <p className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
                      By sending this, you agree to be contacted about your enquiry. See our{" "}
                      <Link href="/privacy" className="underline underline-offset-2 hover:opacity-80" style={{ color: "rgba(255,255,255,0.35)" }}>Privacy Policy</Link>.
                    </p>
                  </div>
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

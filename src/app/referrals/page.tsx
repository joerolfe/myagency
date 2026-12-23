"use client";

import { useState, useSyncExternalStore } from "react";
import { PACKAGES, gbp } from "@/lib/pricing";
import Link from "next/link";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import { siteUrl } from "@/lib/config";
import {
  COMMISSION_RATE,
  REFERRER_EVENT,
  REFERRER_KEY,
  clearReferrer,
  makeCode,
  parseReferrer,
  referralLink,
  saveReferrer,
  type SavedReferrer,
} from "@/lib/referral";

const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

const fieldClass =
  "w-full text-sm px-4 py-3 outline-none text-white placeholder:text-white/25 bg-[#0a0a0a] border border-white/10 " +
  "transition-[border-color,box-shadow] duration-200 hover:border-white/20 focus:border-[#c9a84c] focus:shadow-[0_0_0_3px_rgba(201,168,76,0.12)]";

const pct = `${Math.round(COMMISSION_RATE * 100)}%`;
const money = (n: number) => `£${(n * COMMISSION_RATE).toFixed(2).replace(/\.00$/, "")}`;

// What a referrer would earn on each package's build price. Business System is a from-price.
const examples = (["small", "medium", "premium", "businessSystem"] as const).map((id) => ({
  label: PACKAGES[id].name,
  price: PACKAGES[id].upfront,
  from: Boolean(PACKAGES[id].from),
}));
const pounds = gbp;

const steps = [
  { n: "01", title: "Get your link", body: "Pop your name and email in below and you'll get your own referral link straight away." },
  { n: "02", title: "Share it", body: "Send it to any business owner who needs a website or business system: by text, WhatsApp, email, wherever." },
  { n: "03", title: "Get paid", body: `Once they've paid for their build in full, you get ${pct} of the build price, paid straight to your bank.` },
];

const terms = [
  `Commission is ${pct} of the referred customer's full build price: the one-off price of their website or business system. Monthly fees and add-ons, such as automations, aren't included.`,
  "It's paid once they've paid the build price in full, by bank transfer within 14 days. I'll get in touch for your bank details.",
  "The business must be new to Rolfe Brand Scaling, and must either use your link or give your referral code when they get in touch.",
  "If two people refer the same business, the first referral counts.",
  "You can't refer yourself or your own business.",
  "If the payment is refunded, no commission is due.",
  "I may change or end the scheme at any time. Referrals made before a change are still paid under the terms that applied when they were made.",
];

// The referrer's saved link lives in localStorage; read it without a hydration mismatch.
const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(REFERRER_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(REFERRER_EVENT, onChange);
  };
};
const readSaved = () => {
  try {
    return localStorage.getItem(REFERRER_KEY);
  } catch {
    return null;
  }
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-black tracking-[0.4em] uppercase mb-4" style={{ color: "#c9a84c" }}>
      {children}
    </p>
  );
}

function YourLink({ referrer, onReset }: { referrer: SavedReferrer; onReset: () => void }) {
  const link = referralLink(siteUrl, referrer.code);
  const [copied, setCopied] = useState(false);
  const message = `I used Rolfe Brand Scaling for my website and they're great. They'll build you a free demo before you pay anything: ${link}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the link is selectable on screen.
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Rolfe Brand Scaling", text: message, url: link });
      } catch {}
    } else {
      copy();
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <span className="w-9 h-9 flex items-center justify-center flex-shrink-0" style={{ background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.3)" }}>
          <svg width="14" height="12" viewBox="0 0 14 12" fill="none"><path d="M1 6L5 10L13 2" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <div>
          <p className="font-black text-white text-lg leading-tight" style={{ fontFamily: "var(--font-geist-sans)" }}>
            Your link is ready, {referrer.name.split(" ")[0]}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>Anyone who gets in touch through it is linked to you.</p>
        </div>
      </div>

      <label className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>
        Your referral link
      </label>
      <div className="flex items-stretch" style={{ border: "1px solid rgba(201,168,76,0.4)", background: "#0a0a0a" }}>
        <input
          readOnly
          value={link}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none"
          aria-label="Your referral link"
        />
        <button
          type="button"
          onClick={copy}
          className="flex-shrink-0 px-4 text-[11px] font-black tracking-widest uppercase transition-opacity hover:opacity-90"
          style={{ background: "#c9a84c", color: "#0a0a0a", minWidth: 84 }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
        Your code is <span className="font-bold text-white/70">{referrer.code}</span>: they can also type it into the contact form.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-3.5 text-[12px] font-black tracking-wide text-white border transition-colors hover:border-white/30"
          style={{ borderColor: "rgba(255,255,255,0.14)" }}
        >
          Share on WhatsApp
        </a>
        <button
          type="button"
          onClick={share}
          className="flex items-center justify-center gap-2 py-3.5 text-[12px] font-black tracking-wide text-white border transition-colors hover:border-white/30"
          style={{ borderColor: "rgba(255,255,255,0.14)" }}
        >
          Share another way
        </button>
      </div>

      <button type="button" onClick={onReset} className="mt-6 text-xs underline underline-offset-4" style={{ color: "rgba(255,255,255,0.35)" }}>
        Not you? Create a different link
      </button>
    </div>
  );
}

export default function ReferralsPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  // Kept in state as well as storage, so the link still shows if storage is blocked.
  const [created, setCreated] = useState<SavedReferrer | null>(null);
  const saved = parseReferrer(useSyncExternalStore(subscribe, readSaved, () => null));
  const referrer = created ?? saved;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // Spam trap: people never see this box, so if it's ticked a bot filled the form in.
    if (data.get("botcheck")) return;
    setStatus("loading");
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const code = makeCode(name);
    try {
      // Joe gets the referrer's details with their code: that email is the record of who owns it.
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `New referral partner: ${name} — code ${code}`,
          name,
          email,
          phone: data.get("phone") || "Not provided",
          "Referral Code": code,
          "Referral Link": referralLink(siteUrl, code),
          message: `${name} has joined the referral scheme. Enquiries through their link will show the referral code ${code}.`,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error("Not sent");
      const r = { name, email, code };
      saveReferrer(r);
      setCreated(r);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  const reset = () => {
    clearReferrer();
    setCreated(null);
  };

  return (
    <main style={{ background: "#0a0a0a", position: "relative" }}>
      <div className="absolute inset-x-0 top-0 h-[80vh] pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 60% at 30% 0%, rgba(201,168,76,0.13) 0%, transparent 70%)" }} />

      <HomeNav />

      {/* Hero + form */}
      <section className="relative px-6 pt-32 md:pt-40 pb-20 md:pb-28">
        <div className="max-w-6xl mx-auto grid md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-12 md:gap-16 lg:gap-24 items-start">
          <div>
            <Eyebrow>Referral scheme</Eyebrow>
            <h1 className="font-black text-white mb-6" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(36px,5vw,68px)", letterSpacing: "-0.045em", lineHeight: 1 }}>
              Know a business that needs a website?{" "}
              <span style={{ color: "#c9a84c" }}>Earn {pct}.</span>
            </h1>
            <p className="text-base md:text-lg leading-relaxed max-w-lg" style={{ color: "rgba(255,255,255,0.5)" }}>
              Refer someone to Rolfe Brand Scaling and you get {pct}{" "}of their build price once they&apos;ve paid in full.
              No limit on how many people you refer.
            </p>

            {/* What you'd earn */}
            <div className="mt-10 max-w-lg" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
              <p className="px-5 py-3 text-[10px] font-black tracking-[0.25em] uppercase" style={{ color: "rgba(255,255,255,0.35)", background: "rgba(255,255,255,0.03)" }}>
                What you&apos;d earn
              </p>
              <ul>
                {examples.map((x) => (
                  <li key={x.label} className="flex items-baseline justify-between gap-4 px-5 py-3.5" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                    <span className="text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                      {x.label} <span style={{ color: "rgba(255,255,255,0.3)" }}>{x.from ? "from " : ""}{pounds(x.price)}</span>
                    </span>
                    <span className="font-black text-[15px] whitespace-nowrap" style={{ color: "#c9a84c", fontFamily: "var(--font-geist-sans)" }}>
                      {x.from ? "from " : ""}{money(x.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Form / your link */}
          <div className="md:sticky md:top-28 p-6 sm:p-8" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="h-px -mx-6 sm:-mx-8 -mt-6 sm:-mt-8 mb-6 sm:mb-8" style={{ background: "linear-gradient(90deg, transparent, #c9a84c, transparent)" }} />
            {referrer ? (
              <YourLink referrer={referrer} onReset={reset} />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div aria-hidden="true" className="absolute w-px h-px overflow-hidden" style={{ left: -9999 }}>
                  <label>Leave this box empty<input type="checkbox" name="botcheck" tabIndex={-1} /></label>
                </div>
                <div>
                  <p className="font-black text-white text-xl" style={{ fontFamily: "var(--font-geist-sans)", letterSpacing: "-0.02em" }}>Get your referral link</p>
                  <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.4)" }}>Takes ten seconds. I&apos;ll use these details to pay you.</p>
                </div>
                {[
                  { label: "Your name", name: "name", type: "text", placeholder: "Sarah Jones", autoComplete: "name", required: true },
                  { label: "Your email", name: "email", type: "email", placeholder: "sarah@example.com", autoComplete: "email", required: true },
                  { label: "Phone (optional)", name: "phone", type: "tel", placeholder: "07700 000 000", autoComplete: "tel", required: false },
                ].map((f) => (
                  <div key={f.name}>
                    <label htmlFor={`ref-${f.name}`} className="block text-[11px] font-black tracking-[0.15em] uppercase mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>
                      {f.label}{f.required && <span className="ml-1" style={{ color: "#c9a84c" }}>*</span>}
                    </label>
                    <input id={`ref-${f.name}`} name={f.name} type={f.type} placeholder={f.placeholder} autoComplete={f.autoComplete} required={f.required} className={fieldClass} />
                  </div>
                ))}

                {status === "error" && (
                  <p className="text-sm" style={{ color: "#ef4444" }}>
                    Something went wrong. Try again or{" "}
                    <a href="https://wa.me/447857859135" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">WhatsApp me</a>.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full flex items-center justify-center gap-2 py-4 text-sm font-black transition-[filter,opacity] duration-200 hover:brightness-110 disabled:opacity-60"
                  style={{ background: "#c9a84c", color: "#0a0a0a" }}
                >
                  {status === "loading" ? "Creating your link…" : "Get my referral link →"}
                </button>
                <p className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.3)" }}>
                  By joining you agree to the scheme terms below. Your details are handled as set out in the{" "}
                  <Link href="/privacy" className="underline underline-offset-2">privacy policy</Link>.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-20 md:py-28" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-6xl mx-auto">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="font-black text-white mb-12 md:mb-16" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(28px,4vw,52px)", letterSpacing: "-0.04em", lineHeight: 1.02 }}>
            Three steps. No catch.
          </h2>
          <div className="grid md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.n} className={`py-8 md:py-2 md:px-10 first:md:pl-0 last:md:pr-0 border-white/[0.08] ${i > 0 ? "max-md:border-t md:border-l" : ""}`}>
                <p className="text-[11px] font-black tracking-[0.3em] mb-4" style={{ color: "#c9a84c" }}>{s.n}</p>
                <h3 className="font-black text-white mb-2" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(20px,2.2vw,28px)", letterSpacing: "-0.035em" }}>{s.title}</h3>
                <p className="text-sm md:text-[15px] leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Terms */}
      <section className="px-6 py-20 md:py-28" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="max-w-3xl mx-auto">
          <Eyebrow>The small print</Eyebrow>
          <h2 className="font-black text-white mb-8" style={{ fontFamily: "var(--font-geist-sans)", fontSize: "clamp(24px,3vw,36px)", letterSpacing: "-0.04em" }}>
            Scheme terms
          </h2>
          <ol className="space-y-4">
            {terms.map((t, i) => (
              <li key={i} className="flex gap-4 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                <span className="flex-shrink-0 w-6 text-[11px] font-black pt-0.5" style={{ color: "#c9a84c" }}>{String(i + 1).padStart(2, "0")}</span>
                {t}
              </li>
            ))}
          </ol>
          <p className="mt-10 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
            Questions?{" "}
            <Link href="/contact" className="font-bold underline underline-offset-4" style={{ color: "#c9a84c" }}>Get in touch</Link>.
          </p>
        </div>
      </section>

      <HomeFooter />
    </main>
  );
}

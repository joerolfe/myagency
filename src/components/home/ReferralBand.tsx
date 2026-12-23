import Link from "next/link";
import { PACKAGES, gbp } from "@/lib/pricing";
import { COMMISSION_RATE } from "@/lib/referral";

const pct = `${Math.round(COMMISSION_RATE * 100)}%`;
const commission = (price: number) => gbp(Math.round(price * COMMISSION_RATE * 100) / 100);

/** Homepage strip pointing existing customers (and anyone else) to the referral scheme. Static. */
export default function ReferralBand() {
  return (
    <section className="px-6 pb-20 md:pb-28" style={{ background: "#0a0a0a" }}>
      <Link
        href="/referrals"
        className="group relative block max-w-7xl mx-auto overflow-hidden p-7 md:p-12 transition-colors duration-300 hover:border-[#c9a84c]/60"
        style={{ background: "#111", border: "1px solid rgba(201,168,76,0.3)" }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 120% at 100% 50%, rgba(201,168,76,0.12) 0%, transparent 70%)" }} />
        <div className="relative md:flex md:items-center md:justify-between md:gap-12">
          <div>
            <p className="text-[10px] font-black tracking-[0.4em] uppercase mb-3" style={{ color: "#c9a84c" }}>Refer &amp; earn</p>
            <h2
              className="font-black text-white"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: "clamp(26px, 3.4vw, 44px)", letterSpacing: "-0.04em", lineHeight: 1.05 }}
            >
              Know a business that needs a website?{" "}
              <span style={{ color: "#c9a84c" }}>Earn {pct}.</span>
            </h2>
            <p className="mt-3 text-sm md:text-base leading-relaxed max-w-xl" style={{ color: "rgba(255,255,255,0.5)" }}>
              Send them your referral link. Once they&apos;ve paid in full, you get {pct} of their build price: {commission(PACKAGES.medium.upfront)} on a Medium website, from {commission(PACKAGES.businessSystem.upfront)} on a Business System.
            </p>
          </div>
          <span
            className="mt-6 md:mt-0 flex-shrink-0 inline-flex w-full md:w-auto items-center justify-between md:justify-center gap-3 px-6 py-4 font-black text-[13px] tracking-[0.12em] uppercase"
            style={{ background: "#c9a84c", color: "#0a0a0a" }}
          >
            Get your link
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="transition-transform duration-300 group-hover:translate-x-1">
              <path d="M1 6h10M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </Link>
    </section>
  );
}

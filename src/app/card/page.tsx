import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { card } from "@/lib/card";
import { qrSvg } from "@/lib/qr";

export const metadata: Metadata = {
  title: `${card.name} — Digital Business Card`,
  description: `${card.name}, ${card.title} at ${card.company}. Call, WhatsApp, or save my details.`,
  robots: { index: false, follow: true },
};

const icon = {
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z" />,
  insta: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
};

function Action({ href, label, sub, children, external, wide }: { href: string; label: string; sub: string; children: React.ReactNode; external?: boolean; wide?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${wide ? "min-[360px]:col-span-2 " : ""}flex items-center gap-2.5 p-3 transition-colors duration-200 hover:bg-white/[0.06] active:bg-white/[0.08]`}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14 }}
    >
      <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center" style={{ background: "rgba(201,168,76,0.1)", borderRadius: 9 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          {children}
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-bold text-white leading-tight">{label}</span>
        <span className="block text-[11px] truncate" style={{ color: "rgba(255,255,255,0.4)" }}>{sub}</span>
      </span>
    </a>
  );
}

export default async function CardPage() {
  // Drawn at build time, straight into the page: no request, sharp at any size.
  const qr = await qrSvg({ margin: 0 });
  const domain = card.website.replace(/^https?:\/\//, "");

  return (
    <main className="relative min-h-svh flex items-center justify-center px-5 py-10" style={{ background: "#0a0a0a" }}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(201,168,76,0.14) 0%, transparent 70%)" }}
      />

      <div className="relative w-full max-w-[400px]">
        {/* ── The card ── */}
        <section
          className="relative overflow-hidden"
          style={{
            borderRadius: 28,
            background: "linear-gradient(160deg, #161616 0%, #0e0e0e 60%, #121110 100%)",
            border: "1px solid rgba(201,168,76,0.28)",
            boxShadow: "0 40px 80px -30px rgba(0,0,0,0.9), 0 0 80px rgba(201,168,76,0.08)",
          }}
        >
          <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, #c9a84c, transparent)" }} />
          {/* Faint contour lines, as on the site */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Cellipse cx='300' cy='120' rx='290' ry='190' fill='none' stroke='%23c9a84c' stroke-width='0.6'/%3E%3Cellipse cx='300' cy='120' rx='220' ry='140' fill='none' stroke='%23c9a84c' stroke-width='0.6'/%3E%3Cellipse cx='300' cy='120' rx='150' ry='92' fill='none' stroke='%23c9a84c' stroke-width='0.6'/%3E%3C/svg%3E")`,
              backgroundSize: "600px 600px",
              backgroundPosition: "center top",
              opacity: 0.07,
            }}
          />

          <div className="relative p-6 pb-7">
            <div className="flex items-center justify-between">
              <span className="font-black text-white text-[22px] leading-none" style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "-0.04em" }}>
                Rolfe<span style={{ color: "#c9a84c" }}>.</span>
              </span>
              <span className="text-[9px] font-black tracking-[0.3em] uppercase" style={{ color: "rgba(201,168,76,0.7)" }}>
                Brand Scaling
              </span>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <div className="relative flex-shrink-0 w-[76px] h-[76px] rounded-full overflow-hidden" style={{ boxShadow: "0 0 0 2px #0e0e0e, 0 0 0 3px rgba(201,168,76,0.6)" }}>
                <Image src="/joe.png" alt={card.name} fill sizes="76px" className="object-cover object-top" priority />
              </div>
              <div className="min-w-0">
                <h1 className="font-black text-white leading-none" style={{ fontFamily: "var(--font-geist-sans), sans-serif", fontSize: 26, letterSpacing: "-0.035em" }}>
                  {card.name}
                </h1>
                <p className="mt-2 text-[13px] font-semibold" style={{ color: "#c9a84c" }}>{card.title}</p>
                <p className="mt-0.5 text-[12px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                  {card.company} · {card.location}
                </p>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
              <Action href={card.phone.href} label="Call" sub={card.phone.display}>{icon.phone}</Action>
              <Action href={card.whatsapp} label="WhatsApp" sub="Message me" external>{icon.chat}</Action>
              <Action href={`mailto:${card.email}`} label="Email" sub={card.email} wide>{icon.mail}</Action>
              <Action href={card.instagram.href} label="Instagram" sub={card.instagram.handle} external>{icon.insta}</Action>
              <Action href="/" label="Website" sub="See my work">{icon.globe}</Action>
            </div>

            <a
              href="/card/contact.vcf"
              className="mt-3 flex items-center justify-center gap-2.5 py-4 text-[13px] font-black tracking-[0.12em] uppercase transition-[filter] hover:brightness-110"
              style={{ background: "#c9a84c", color: "#0a0a0a", borderRadius: 14 }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" />
              </svg>
              Save my contact
            </a>
          </div>
        </section>

        {/* ── QR code ── */}
        <section
          className="mt-5 p-5 flex items-center gap-5"
          style={{ borderRadius: 22, background: "#111", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {/* Tappable too: someone viewing this card on their phone can't scan their own screen */}
          <Link
            href="/intro"
            aria-label="Play the intro video"
            className="group relative flex-shrink-0 w-[116px] h-[116px] p-3 bg-white transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
            style={{ borderRadius: 14 }}
          >
            <span
              className="block w-full h-full [&>svg]:w-full [&>svg]:h-full"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <span className="absolute inset-0 rounded-[14px] ring-2 ring-[#c9a84c]/0 transition-[box-shadow] duration-200 group-hover:ring-[#c9a84c]/70" />
          </Link>
          <div className="min-w-0">
            <p className="font-black text-white text-[15px] leading-tight" style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "-0.02em" }}>
              Scan or tap play to see what I build
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>
              Plays a short intro, then opens the site.
            </p>
            <Link
              href="/intro"
              className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 text-[11px] font-black tracking-[0.14em] uppercase"
              style={{ background: "#c9a84c", color: "#0a0a0a", borderRadius: 999 }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
              Play intro
            </Link>
            <div className="mt-3.5 flex items-center gap-4 text-[10px] font-black tracking-[0.18em] uppercase">
              <a href="/card/qr.png" download="rolfe-qr.png" style={{ color: "#c9a84c" }}>Save PNG</a>
              <a href="/card/qr.svg" download="rolfe-qr.svg" style={{ color: "rgba(255,255,255,0.5)" }}>Print SVG</a>
            </div>
          </div>
        </section>

        <Link
          href="/"
          className="mt-6 mx-auto flex w-fit items-center gap-2 text-[12px] font-bold"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icon.globe}</svg>
          {domain}
        </Link>
      </div>
    </main>
  );
}

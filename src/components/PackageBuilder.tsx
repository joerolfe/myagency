"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AUTOMATIONS,
  BUNDLE,
  BUNDLE_SAVINGS,
  EMPTY_SELECTION,
  EXTRAS,
  EXTRA_PAGE,
  PACKAGES,
  estimate,
  gbp,
  pageCount,
  whatYouGet,
  selectionToQuery,
  type AutomationId,
  type ExtraId,
  type Selection,
} from "@/lib/pricing";

const GOLD = "#c9a84c";

const Check = ({ on }: { on: boolean }) => (
  <span
    className="flex-shrink-0 w-5 h-5 flex items-center justify-center transition-colors duration-200"
    style={{ border: `1px solid ${on ? GOLD : "rgba(255,255,255,0.25)"}`, background: on ? GOLD : "transparent" }}
    aria-hidden="true"
  >
    {on && (
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
        <path d="M2.5 6L5 8.5L9.5 4" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </span>
);

const SoonTag = () => (
  <span className="ml-2 inline-block align-middle text-[8.5px] font-black tracking-[0.18em] uppercase px-1.5 py-0.5" style={{ border: "1px solid rgba(201,168,76,0.35)", color: GOLD }}>
    Coming soon
  </span>
);

/** A tappable option backed by a real checkbox, so it works with Tab and Space. */
function Tile({ checked, onChange, title, price, disabled = false }: { checked: boolean; onChange: () => void; title: string; price: string; disabled?: boolean }) {
  return (
    <label
      className={`flex items-center gap-3 px-4 py-3.5 transition-colors duration-200 has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[#c9a84c] ${disabled ? "cursor-default" : "cursor-pointer hover:border-white/25"}`}
      style={{ border: `1px solid ${checked ? "rgba(201,168,76,0.55)" : "rgba(255,255,255,0.1)"}`, background: checked ? "rgba(201,168,76,0.06)" : "transparent" }}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} disabled={disabled} />
      <Check on={checked} />
      <span className="flex-1 min-w-0 text-[14px] font-semibold text-white leading-snug">{title}</span>
      <span className="flex-shrink-0 text-[12.5px] font-bold text-right" style={{ color: checked ? GOLD : "rgba(255,255,255,0.5)" }}>{price}</span>
    </label>
  );
}

function Group({ n, title, children, sub }: { n: string; title: string; sub?: React.ReactNode; children: React.ReactNode }) {
  return (
    <fieldset className="p-5 sm:p-6" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "#0f0f0f" }}>
      <legend className="sr-only">{title}</legend>
      <div className="flex items-baseline gap-3 mb-1">
        <span className="text-[11px] font-black tracking-[0.2em]" style={{ color: GOLD }}>{n}</span>
        <h3 className="font-black text-white text-[17px]" style={{ fontFamily: "var(--font-geist-sans)", letterSpacing: "-0.02em" }}>{title}</h3>
      </div>
      {sub && <div className="text-[12.5px] leading-relaxed mb-4 pl-[30px]" style={{ color: "rgba(255,255,255,0.45)" }}>{sub}</div>}
      {!sub && <div className="mb-4" />}
      {children}
    </fieldset>
  );
}

export default function PackageBuilder() {
  const [sel, setSel] = useState<Selection>(EMPTY_SELECTION);
  const est = estimate(sel);
  const quoteHref = `/contact?${selectionToQuery(sel)}`;
  const websiteIncluded = est.tier !== "small"; // Medium and Premium include every extra

  const toggleExtra = (id: ExtraId) =>
    setSel((s) => ({ ...s, extras: s.extras.includes(id) ? s.extras.filter((x) => x !== id) : [...s.extras, id] }));
  const toggleAuto = (id: AutomationId) =>
    setSel((s) => ({ ...s, automations: s.automations.includes(id) ? s.automations.filter((x) => x !== id) : [...s.automations, id] }));
  const setPages = (n: number) => setSel((s) => ({ ...s, pages: Math.max(0, Math.min(EXTRA_PAGE.max, n)) }));

  // The phone estimate bar shows only while the calculator is on screen.
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-estimate-bar", inView);
    return () => document.documentElement.removeAttribute("data-estimate-bar");
  }, [inView]);

  const groups = whatYouGet(sel);

  // Desktop: the summary sticks below the menu bar. When it's taller than the screen it sticks by
  // its bottom edge instead, so you scroll through all of it and the button is never out of reach.
  const asideRef = useRef<HTMLElement>(null);
  const [stickTop, setStickTop] = useState(112);
  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    const measure = () => setStickTop(Math.min(112, window.innerHeight - el.offsetHeight - 24));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={ref}>
      <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] gap-6 lg:gap-8 items-start">
        {/* Options */}
        <div className="flex flex-col gap-4">
          <Group
            n="01"
            title="Your website"
            sub={<>Starts with <span className="text-white font-semibold">Small: {gbp(PACKAGES.small.upfront)} + {gbp(PACKAGES.small.monthly)}/month</span>. One page, contact form, hosting and one round of changes.</>}
          >
            <div className={sel.admin ? "opacity-45 pointer-events-none" : ""} aria-disabled={sel.admin}>
              {/* Extra pages */}
              <div className="flex items-center gap-3 px-4 py-3" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold text-white leading-snug" id="pages-label">Extra pages</p>
                  <p className="text-[12px]" style={{ color: "rgba(255,255,255,0.45)" }}>
                    {websiteIncluded ? "Up to 6 pages included" : `${gbp(EXTRA_PAGE.price)} each, up to ${EXTRA_PAGE.max}`}
                  </p>
                </div>
                <div className="flex items-center" role="group" aria-labelledby="pages-label">
                  <button type="button" onClick={() => setPages(sel.pages - 1)} disabled={sel.pages === 0 || sel.admin} aria-label="One fewer page" className="w-10 h-10 flex items-center justify-center text-lg font-bold text-white disabled:opacity-30 transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a84c]" style={{ border: "1px solid rgba(255,255,255,0.15)" }}>−</button>
                  <output className="w-10 text-center font-black text-white text-[16px] tabular-nums" aria-live="polite" aria-label={`${sel.pages} extra pages`}>{sel.pages}</output>
                  <button type="button" onClick={() => setPages(sel.pages + 1)} disabled={sel.pages === EXTRA_PAGE.max || sel.admin} aria-label="One more page" className="w-10 h-10 flex items-center justify-center text-lg font-bold text-white disabled:opacity-30 transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a84c]" style={{ border: "1px solid rgba(255,255,255,0.15)" }}>+</button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-2 mt-2">
                {EXTRAS.map((x) => (
                  <Tile
                    key={x.id}
                    checked={sel.extras.includes(x.id)}
                    onChange={() => toggleExtra(x.id)}
                    title={x.label}
                    price={websiteIncluded ? "Included" : `+ ${gbp(x.price)}`}
                    disabled={sel.admin}
                  />
                ))}
              </div>
            </div>

            <div aria-live="polite">
              {est.tier === "medium" && (
                <p className="mt-4 text-[13px] leading-relaxed px-4 py-3" style={{ background: "rgba(201,168,76,0.07)", borderLeft: `2px solid ${GOLD}`, color: "rgba(255,255,255,0.8)" }}>
                  <span className="font-black" style={{ color: GOLD }}>Switched to Medium.</span> Small plus these extras reached {gbp(PACKAGES.medium.upfront)}, so you get Medium instead: {gbp(PACKAGES.medium.upfront)} + {gbp(PACKAGES.medium.monthly)}/month, with up to 6 pages and every extra above included.
                </p>
              )}
              {est.tier === "premium" && (
                <p className="mt-4 text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                  Premium includes everything in Medium: up to 6 pages and every extra above.
                </p>
              )}
            </div>
          </Group>

          <Group n="02" title="Admin system" sub={<>Switches to <span className="text-white font-semibold">Premium: {gbp(PACKAGES.premium.upfront)} + {gbp(PACKAGES.premium.monthly)}/month</span>, which includes Medium.</>}>
            <button
              type="button"
              role="switch"
              aria-checked={sel.admin}
              onClick={() => setSel((s) => ({ ...s, admin: !s.admin }))}
              className="w-full flex items-center gap-4 px-4 py-3.5 text-left transition-colors duration-200 hover:border-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]"
              style={{ border: `1px solid ${sel.admin ? "rgba(201,168,76,0.55)" : "rgba(255,255,255,0.1)"}`, background: sel.admin ? "rgba(201,168,76,0.06)" : "transparent" }}
            >
              <span className="relative flex-shrink-0 w-11 h-6 transition-colors duration-200" style={{ background: sel.admin ? GOLD : "rgba(255,255,255,0.15)", borderRadius: 999 }} aria-hidden="true">
                <span className="absolute top-0.5 w-5 h-5 bg-white transition-[left] duration-200" style={{ left: sel.admin ? 22 : 2, borderRadius: 999 }} />
              </span>
              <span className="flex-1 text-[14px] font-semibold text-white">Add the admin system</span>
              <span className="text-[12.5px] font-bold" style={{ color: sel.admin ? GOLD : "rgba(255,255,255,0.5)" }}>{sel.admin ? "On" : "Off"}</span>
            </button>
            <ul className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[12.5px]" style={{ color: "rgba(255,255,255,0.6)" }}>
              <li>· Leads, customers and jobs</li>
              <li>· Calendar and to-dos</li>
              <li>· Quotes and invoices</li>
              <li>· 2-step verification and backups</li>
              <li>· AI booking chatbot<SoonTag /></li>
            </ul>
          </Group>

          <Group n="03" title="Automations" sub={<>Optional. All four together is the <span className="text-white font-semibold">{BUNDLE.name}: {gbp(BUNDLE.setup)} + {gbp(BUNDLE.monthly)}/month</span>.</>}>
            <div className="grid sm:grid-cols-2 gap-2">
              {AUTOMATIONS.map((a) => (
                <Tile
                  key={a.id}
                  checked={sel.automations.includes(a.id)}
                  onChange={() => toggleAuto(a.id)}
                  title={a.title}
                  price={est.automations.bundle ? "In bundle" : `${gbp(a.setup)} + ${gbp(a.monthly)}/mo`}
                />
              ))}
            </div>
            <div aria-live="polite">
              {est.automations.bundle && (
                <p className="mt-4 text-[13px] leading-relaxed px-4 py-3" style={{ background: "rgba(201,168,76,0.07)", borderLeft: `2px solid ${GOLD}`, color: "rgba(255,255,255,0.8)" }}>
                  <span className="font-black" style={{ color: GOLD }}>{BUNDLE.name} applied.</span> All four for {gbp(BUNDLE.setup)} + {gbp(BUNDLE.monthly)}/month, saving {gbp(BUNDLE_SAVINGS.setup)} on setup and {gbp(BUNDLE_SAVINGS.monthly)} a month.
                </p>
              )}
              {est.bundleIsCheaper && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3" style={{ background: "rgba(201,168,76,0.07)", borderLeft: `2px solid ${GOLD}` }}>
                  <p className="flex-1 text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,0.8)" }}>
                    <span className="font-black" style={{ color: GOLD }}>All four is cheaper:</span> {gbp(BUNDLE.setup)} + {gbp(BUNDLE.monthly)}/month for the whole bundle.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSel((s) => ({ ...s, automations: AUTOMATIONS.map((a) => a.id) }))}
                    className="flex-shrink-0 px-4 py-2.5 text-[11px] font-black tracking-widest uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    style={{ background: GOLD, color: "#0a0a0a" }}
                  >
                    Switch to the bundle
                  </button>
                </div>
              )}
            </div>
          </Group>

          {/* Business System sits outside the calculator */}
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
            <div className="flex-1">
              <p className="font-black text-white text-[16px]" style={{ fontFamily: "var(--font-geist-sans)" }}>{PACKAGES.businessSystem.name}</p>
              <p className="text-[12.5px] leading-relaxed mt-1" style={{ color: "rgba(255,255,255,0.45)" }}>
                Your office, your team and your suppliers in one place. Built around how the business works, with features and a fixed price agreed in writing.
              </p>
            </div>
            <Link
              href="/contact?need=business-system"
              className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 text-[12px] font-black transition-colors duration-200 hover:bg-[#c9a84c] hover:text-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a84c]"
              style={{ border: `1px solid ${GOLD}`, color: GOLD }}
            >
              From {gbp(PACKAGES.businessSystem.upfront)}, talk to me →
            </Link>
          </div>
        </div>

        {/* Summary — beside the options on desktop */}
        <aside ref={asideRef} className="lg:sticky p-6" style={{ top: stickTop, background: "#111", border: "1px solid rgba(201,168,76,0.4)", boxShadow: "0 12px 50px rgba(201,168,76,0.08)" }} aria-label="Your estimate">
          <p className="text-[10px] font-black tracking-[0.3em] uppercase mb-4" style={{ color: GOLD }}>Estimate</p>
          <p className="text-[13px] mb-4" style={{ color: "rgba(255,255,255,0.55)" }}>
            A <span className="font-bold text-white">{pageCount(sel)}-page</span> website{groups.length > 1 ? " with automations" : ""}.
          </p>
          <div className="flex flex-col gap-6" data-testid="est-includes">
            {groups.map((g) => (
              <section key={g.title} aria-label={g.kind === "automations" ? "Automations" : "Website"}>
                {/* Labelled divider: keeps the website and the automations visibly apart */}
                <div className="flex items-center gap-3 mb-3" aria-hidden="true">
                  <span className="text-[9.5px] font-black tracking-[0.28em] uppercase" style={{ color: GOLD }}>{g.kind === "automations" ? "Automations" : "Website"}</span>
                  <span className="flex-1 h-px" style={{ background: g.kind === "automations" ? "rgba(201,168,76,0.35)" : "rgba(255,255,255,0.1)" }} />
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-black text-white text-[15px]" style={{ fontFamily: "var(--font-geist-sans)" }}>{g.title}</p>
                  <p className="text-[12.5px] font-semibold whitespace-nowrap" style={{ color: "rgba(255,255,255,0.7)" }}>{gbp(g.upfront)} + {gbp(g.monthly)}/mo</p>
                </div>
                {g.note && <p className="text-[11.5px] mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>{g.note}</p>}
                <ul className="mt-3 grid gap-y-1.5">
                  {g.items.map((it) => (
                    <li key={it.text} className="flex items-start gap-2.5 text-[12.5px] leading-snug" style={{ color: it.chosen ? "#fff" : "rgba(255,255,255,0.62)" }}>
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 mt-[3px]" aria-hidden="true">
                        <path d="M2.5 6L5 8.5L9.5 4" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{it.text}{it.soon && <SoonTag />}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 pt-5 mt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}>
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] uppercase mb-1" style={{ color: "rgba(255,255,255,0.4)" }}>One-off</p>
              <p className="font-black text-[28px] leading-none tabular-nums" style={{ color: GOLD, fontFamily: "var(--font-geist-sans)" }} data-testid="est-upfront">{gbp(est.upfront)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] uppercase mb-1" style={{ color: "rgba(255,255,255,0.4)" }}>Monthly</p>
              <p className="font-black text-[28px] leading-none text-white tabular-nums" style={{ fontFamily: "var(--font-geist-sans)" }} data-testid="est-monthly">{gbp(est.monthly)}</p>
            </div>
          </div>
          <Link href={quoteHref} className="mt-6 block text-center py-3.5 text-sm font-black transition-[filter] duration-300 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ background: GOLD, color: "#0a0a0a" }}>
            Get this quote →
          </Link>
          <p className="mt-3 text-[11px] leading-relaxed text-center" style={{ color: "rgba(255,255,255,0.35)" }}>
            This is an estimate. I&apos;ll confirm the price with you before any work starts.
          </p>
        </aside>
      </div>

      <p className="mt-8 text-center text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
        Just want automations?{" "}
        <Link href="/contact?need=automations" className="font-bold underline-offset-4 hover:underline" style={{ color: GOLD }}>
          Tell me what you need →
        </Link>
      </p>

      {/* Phones: totals pinned to the bottom of the screen while the calculator is in view */}
      <div
        className="lg:hidden fixed inset-x-0 bottom-0 z-50 transition-transform duration-300"
        style={{ transform: inView ? "translateY(0)" : "translateY(110%)", background: "rgba(13,13,13,0.97)", borderTop: `1px solid ${GOLD}`, paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-hidden={!inView}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="flex-1 min-w-0">
            <p className="text-[9px] font-black tracking-[0.25em] uppercase" style={{ color: GOLD }}>Estimate</p>
            <p className="text-white font-black text-[16px] leading-tight tabular-nums whitespace-nowrap" style={{ fontFamily: "var(--font-geist-sans)" }}>
              {gbp(est.upfront)} <span className="text-[11px] font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>one-off</span>
              <span style={{ color: "rgba(255,255,255,0.3)" }}> · </span>
              {gbp(est.monthly)}<span className="text-[11px] font-semibold" style={{ color: "rgba(255,255,255,0.5)" }}>/mo</span>
            </p>
          </div>
          <Link href={quoteHref} tabIndex={inView ? 0 : -1} className="flex-shrink-0 px-4 py-3 text-[12px] font-black" style={{ background: GOLD, color: "#0a0a0a" }}>
            Get this quote →
          </Link>
        </div>
      </div>
    </div>
  );
}

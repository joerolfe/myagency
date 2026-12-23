// Every price on the site comes from this file: packages, extras, automations and the
// "Build your package" calculator. Change a number here and it changes everywhere.

export const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;

export type PackageId = "businessSystem" | "premium" | "medium" | "small";

export const PACKAGES: Record<PackageId, { name: string; upfront: number; monthly: number; from?: boolean }> = {
  businessSystem: { name: "Business System", upfront: 2500, monthly: 250, from: true },
  premium: { name: "Premium", upfront: 1350, monthly: 129 },
  medium: { name: "Medium", upfront: 750, monthly: 49 },
  small: { name: "Small", upfront: 300, monthly: 29 },
};

/** The order packages are shown in across the site. */
export const PACKAGE_ORDER: PackageId[] = ["businessSystem", "premium", "medium", "small"];

/** "£1,350" or "From £2,500". */
export const upfrontLabel = (id: PackageId) => `${PACKAGES[id].from ? "From " : ""}${gbp(PACKAGES[id].upfront)}`;
/** "+ £129/month" */
export const monthlyLabel = (id: PackageId) => `+ ${gbp(PACKAGES[id].monthly)}/month`;

export const PAYMENT_TERMS = {
  small: "Paid in full up front",
  mediumPremium: "50% up front, 50% before going live",
  businessSystem: "40% up front, 30% at working demo, 30% before going live",
  monthly: "Rolling, 30 days' notice",
};

// ── Extras on top of Small (calculator) ─────────────────────────────────────

export const EXTRA_PAGE = { price: 90, max: 5 };

export type ExtraId = "gallery" | "reviews" | "seo" | "gbp";
export const EXTRAS: { id: ExtraId; label: string; price: number }[] = [
  { id: "gallery", label: "Gallery", price: 100 },
  { id: "reviews", label: "Reviews", price: 75 },
  { id: "seo", label: "SEO", price: 150 },
  { id: "gbp", label: "Google Business Profile", price: 100 },
];

// ── Automations ─────────────────────────────────────────────────────────────

export type AutomationId = "missedCall" | "reviews" | "leadFollowUp" | "reminders";

export type Automation = { id: string; title: string; setup: number; monthly: number; description: string; soon?: boolean };

/** The four live automations. Together they make up the Automation Bundle. */
export const AUTOMATIONS: (Automation & { id: AutomationId; short: string })[] = [
  { id: "missedCall", short: "Missed Call", title: "Missed Call Text-Back", setup: 125, monthly: 30, description: "Miss a call on a job? They get a text straight away, so they don't ring the next trade on Google." },
  { id: "reviews", short: "Review Requests", title: "Google Review Requests", setup: 125, monthly: 25, description: "Customers get a friendly text after each job asking for a Google review, with the link ready to tap." },
  { id: "leadFollowUp", short: "Lead Follow-Up", title: "Lead Follow-Up", setup: 150, monthly: 35, description: "Enquiries that haven't booked get automatic follow-up texts, so no lead goes cold." },
  { id: "reminders", short: "Reminders", title: "Appointment Reminders", setup: 125, monthly: 25, description: "Customers get a reminder text the day before, so fewer no-shows and wasted trips." },
];

/** On the way: listed with prices but can't be ordered yet. */
export const COMING_SOON_AUTOMATIONS: Automation[] = [
  { id: "quoteChaser", title: "Quote and Invoice Chaser", setup: 250, monthly: 39, description: "Follows up on quotes that haven't been answered and invoices that haven't been paid.", soon: true },
  { id: "phoneReceptionist", title: "AI Phone Receptionist", setup: 400, monthly: 99, description: "Answers your phone when you can't.", soon: true },
];

export const BUNDLE = { name: "Automation Bundle", setup: 350, monthly: 75 };
export const BUNDLE_SAVINGS = {
  setup: AUTOMATIONS.reduce((s, a) => s + a.setup, 0) - BUNDLE.setup,
  monthly: AUTOMATIONS.reduce((s, a) => s + a.monthly, 0) - BUNDLE.monthly,
};

/** Cheapest way in, for "from" labels. */
export const AUTOMATION_FROM = {
  setup: Math.min(...AUTOMATIONS.map((a) => a.setup)),
  monthly: Math.min(...AUTOMATIONS.map((a) => a.monthly)),
};

// ── Calculator ──────────────────────────────────────────────────────────────

export type Selection = {
  pages: number; // extra pages on top of Small's one page, 0–5
  extras: ExtraId[];
  admin: boolean; // admin system → Premium
  automations: AutomationId[];
};

export const EMPTY_SELECTION: Selection = { pages: 0, extras: [], admin: false, automations: [] };

export type Estimate = {
  tier: "small" | "medium" | "premium";
  /** Small plus extras reached the Medium price, so it moved up to Medium. */
  switchedToMedium: boolean;
  website: { upfront: number; monthly: number };
  automations: { upfront: number; monthly: number; bundle: boolean };
  /** Some automations are picked and all four would cost no more than these. */
  bundleIsCheaper: boolean;
  upfront: number;
  monthly: number;
};

export function estimate(sel: Selection): Estimate {
  const pages = Math.max(0, Math.min(EXTRA_PAGE.max, Math.floor(sel.pages)));
  const extras = EXTRAS.filter((e) => sel.extras.includes(e.id));
  const smallTotal = PACKAGES.small.upfront + pages * EXTRA_PAGE.price + extras.reduce((s, e) => s + e.price, 0);

  let tier: Estimate["tier"];
  let website: Estimate["website"];
  if (sel.admin) {
    tier = "premium";
    website = { upfront: PACKAGES.premium.upfront, monthly: PACKAGES.premium.monthly };
  } else if (smallTotal >= PACKAGES.medium.upfront) {
    tier = "medium";
    website = { upfront: PACKAGES.medium.upfront, monthly: PACKAGES.medium.monthly };
  } else {
    tier = "small";
    website = { upfront: smallTotal, monthly: PACKAGES.small.monthly };
  }

  const picked = AUTOMATIONS.filter((a) => sel.automations.includes(a.id));
  const allFour = picked.length === AUTOMATIONS.length;
  const sum = { upfront: picked.reduce((s, a) => s + a.setup, 0), monthly: picked.reduce((s, a) => s + a.monthly, 0) };
  const automations = allFour ? { upfront: BUNDLE.setup, monthly: BUNDLE.monthly, bundle: true } : { ...sum, bundle: false };
  const bundleIsCheaper = !allFour && picked.length > 0 && sum.upfront >= BUNDLE.setup && sum.monthly >= BUNDLE.monthly;

  return {
    tier,
    switchedToMedium: tier === "medium",
    website,
    automations,
    bundleIsCheaper,
    upfront: website.upfront + automations.upfront,
    monthly: website.monthly + automations.monthly,
  };
}

// ── What the selection includes ─────────────────────────────────────────────

export type Inclusion = { text: string; soon?: boolean; chosen?: boolean };
export type IncludedGroup = { kind: "website" | "automations"; title: string; note?: string; upfront: number; monthly: number; items: Inclusion[] };

/** How many pages the site has: Small's one page plus any extra pages. */
export const pageCount = (sel: Selection) => 1 + Math.max(0, Math.min(EXTRA_PAGE.max, Math.floor(sel.pages)));
const pagesText = (n: number) => `${n} page${n === 1 ? "" : "s"}`;

/**
 * Exactly what the selection gets, grouped as it's priced: the website package, then automations.
 * Only features listed for each package; `chosen` marks the extras the visitor ticked themselves.
 */
export function whatYouGet(sel: Selection): IncludedGroup[] {
  const e = estimate(sel);
  const n = pageCount(sel);
  const picked = (id: ExtraId) => sel.extras.includes(id);
  const groups: IncludedGroup[] = [];

  if (e.tier === "small") {
    groups.push({
      kind: "website",
      title: PACKAGES.small.name,
      upfront: e.website.upfront,
      monthly: e.website.monthly,
      items: [
        { text: n > 1 ? `${pagesText(n)} (1 + ${n - 1} extra)` : pagesText(1), chosen: n > 1 },
        { text: "Contact form" },
        ...EXTRAS.filter((x) => picked(x.id)).map((x) => ({ text: x.label, chosen: true })),
        { text: "Hosting" },
        { text: "One round of changes" },
      ],
    });
  } else {
    const medium: Inclusion[] = [
      { text: `${pagesText(n)} (up to 6 included)`, chosen: n > 1 },
      { text: "Contact form" },
      ...EXTRAS.map((x) => ({ text: x.label, chosen: picked(x.id) })),
      { text: "Hosting" },
      { text: "Small monthly changes" },
    ];
    groups.push(
      e.tier === "medium"
        ? { kind: "website", title: PACKAGES.medium.name, note: "Switched from Small + extras", upfront: e.website.upfront, monthly: e.website.monthly, items: medium }
        : {
            kind: "website",
            title: PACKAGES.premium.name,
            note: "Everything in Medium, plus the admin system",
            upfront: e.website.upfront,
            monthly: e.website.monthly,
            items: [
              ...medium,
              { text: "Admin system: leads, customers and jobs" },
              { text: "Calendar and to-dos" },
              { text: "Quotes and invoices" },
              { text: "2-step verification and backups" },
              { text: "AI booking chatbot", soon: true },
              { text: "Support, fixes and security updates" },
            ],
          },
    );
  }

  const autos = AUTOMATIONS.filter((a) => sel.automations.includes(a.id));
  if (autos.length) {
    groups.push({
      kind: "automations",
      title: e.automations.bundle ? BUNDLE.name : autos.length === 1 ? "Automation" : `Automations (${autos.length})`,
      note: e.automations.bundle ? "All four together" : undefined,
      upfront: e.automations.upfront,
      monthly: e.automations.monthly,
      items: autos.map((a) => ({ text: a.title })),
    });
  }
  return groups;
}

/** Plain-text lines describing a selection and its estimate, for the enquiry email. */
export function describe(sel: Selection): string[] {
  const e = estimate(sel);
  const lines = whatYouGet(sel).map((g) => {
    const items = g.items.map((i) => `${i.text}${i.soon ? " (coming soon)" : ""}`).join(", ");
    return `${g.title}${g.note ? ` (${g.note})` : ""}: ${gbp(g.upfront)} + ${gbp(g.monthly)}/month — ${items}`;
  });
  lines.push(`Estimate: ${gbp(e.upfront)} one-off + ${gbp(e.monthly)}/month`);
  return lines;
}

// Selections travel to the contact form in the link, e.g. ?pages=2&extras=gallery,seo&admin=1&auto=missedCall
export function selectionToQuery(sel: Selection): string {
  const p = new URLSearchParams();
  p.set("quote", "1");
  if (sel.pages) p.set("pages", String(sel.pages));
  if (sel.extras.length) p.set("extras", sel.extras.join(","));
  if (sel.admin) p.set("admin", "1");
  if (sel.automations.length) p.set("auto", sel.automations.join(","));
  return p.toString();
}

/** Reads a selection back from the link; anything unrecognised is ignored. Null if there's no quote. */
export function selectionFromQuery(search: string): Selection | null {
  const p = new URLSearchParams(search);
  if (p.get("quote") !== "1") return null;
  const list = (k: string) => (p.get(k) ?? "").split(",").filter(Boolean);
  const extraIds = EXTRAS.map((e) => e.id as string);
  const autoIds = AUTOMATIONS.map((a) => a.id as string);
  const pages = Number(p.get("pages") ?? 0);
  return {
    pages: Number.isFinite(pages) ? Math.max(0, Math.min(EXTRA_PAGE.max, Math.floor(pages))) : 0,
    extras: list("extras").filter((x) => extraIds.includes(x)) as ExtraId[],
    admin: p.get("admin") === "1",
    automations: list("auto").filter((x) => autoIds.includes(x)) as AutomationId[],
  };
}

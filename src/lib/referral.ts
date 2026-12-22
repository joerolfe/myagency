// Referral scheme: an existing customer gets a personal link (siteUrl/?ref=CODE).
// Anyone who arrives through it has the code remembered in this browser, and the
// contact form sends it along with their enquiry, so Joe can see who referred them.
// No database: when a referrer creates their link, Joe is emailed their details and
// code, which is how a code is matched back to a person.

/** Commission on the referred customer's full build price (not monthly fees or add-ons), paid once they've paid in full. */
export const COMMISSION_RATE = 0.1;

const VISITOR_KEY = "rbs-referred-by"; // the code a visitor arrived with
export const REFERRER_KEY = "rbs-my-referral"; // a referrer's own link, so it's there when they return
const REMEMBER_DAYS = 90;

const CODE_PATTERN = /^[a-z0-9-]{3,40}$/;

/** Cleans up a code typed or pasted by hand; returns null if it can't be a real code. */
export function normaliseCode(raw: string | null | undefined): string | null {
  const code = (raw ?? "").trim().toLowerCase();
  return CODE_PATTERN.test(code) ? code : null;
}

/** A readable, unique-enough code: the referrer's name plus four random characters. */
export function makeCode(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24) || "friend";
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789"; // no look-alikes (0/o, 1/l/i)
  const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => alphabet[n % alphabet.length]).join("");
  return `${slug}-${random}`;
}

export function referralLink(siteUrl: string, code: string) {
  return `${siteUrl}/?ref=${code}`;
}

/**
 * Remembers the code from a ?ref= link. The first referrer wins while it's still valid,
 * so a later link can't take over someone else's referral.
 */
export function rememberVisitorCode(code: string) {
  try {
    if (readVisitorCode()) return;
    localStorage.setItem(VISITOR_KEY, JSON.stringify({ code, at: Date.now() }));
  } catch {
    // Storage blocked (private browsing etc.): the contact form still has a box to type the code.
  }
}

/** The referral code this visitor arrived with, if it's within the last 90 days. */
export function readVisitorCode(): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(VISITOR_KEY) ?? "null") as { code?: string; at?: number } | null;
    if (!saved?.code || !saved.at) return null;
    if (Date.now() - saved.at > REMEMBER_DAYS * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(VISITOR_KEY);
      return null;
    }
    return normaliseCode(saved.code);
  } catch {
    return null;
  }
}

export type SavedReferrer = { name: string; email: string; code: string };

/** Fired in this tab whenever the saved referrer changes ("storage" only fires in other tabs). */
export const REFERRER_EVENT = "rbs-referrer-change";

export function saveReferrer(r: SavedReferrer) {
  try {
    localStorage.setItem(REFERRER_KEY, JSON.stringify(r));
  } catch {}
  window.dispatchEvent(new Event(REFERRER_EVENT));
}

export function clearReferrer() {
  try {
    localStorage.removeItem(REFERRER_KEY);
  } catch {}
  window.dispatchEvent(new Event(REFERRER_EVENT));
}

/** Parses a saved referrer (as stored under REFERRER_KEY). */
export function parseReferrer(raw: string | null): SavedReferrer | null {
  try {
    const r = JSON.parse(raw ?? "null") as SavedReferrer | null;
    return r && normaliseCode(r.code) ? r : null;
  } catch {
    return null;
  }
}

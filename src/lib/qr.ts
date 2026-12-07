import QRCode from "qrcode";
import { introUrl } from "@/lib/card";

/**
 * The business card QR code as an SVG, with a gold play button in the middle so it
 * reads as "scan to watch". Uses the highest error correction (H, ~30% recoverable),
 * which is what lets the badge cover the centre and the code still scan.
 */
export async function qrSvg({ margin = 2 }: { margin?: number } = {}) {
  const svg = await QRCode.toString(introUrl, {
    type: "svg",
    errorCorrectionLevel: "H",
    margin,
    color: { dark: "#0a0a0a", light: "#ffffff" },
  });

  // The library draws in module units: viewBox="0 0 N N".
  const size = Number(svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) /)?.[1]);
  if (!size) return svg;
  const c = size / 2;
  const modules = size - margin * 2;
  // Badge about a fifth of the code's width: well inside what level H can recover.
  const r = modules * 0.105;
  const ring = r + modules * 0.035;
  // Play triangle, nudged right so it looks centred in the circle.
  const t = r * 0.5;
  const tri = `${c - t * 0.7},${c - t} ${c - t * 0.7},${c + t} ${c + t * 1.05},${c}`;

  const badge =
    `<circle cx="${c}" cy="${c}" r="${ring}" fill="#ffffff"/>` +
    `<circle cx="${c}" cy="${c}" r="${r}" fill="#c9a84c"/>` +
    `<polygon points="${tri}" fill="#0a0a0a" stroke="#0a0a0a" stroke-width="${r * 0.12}" stroke-linejoin="round"/>`;

  return svg.replace("</svg>", `${badge}</svg>`);
}

import QRCode from "qrcode";
import { introUrl } from "@/lib/card";

export const dynamic = "force-static";

// The business card QR code as an SVG: sharp at any size, for print.
export async function GET() {
  const svg = await QRCode.toString(introUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#0a0a0a", light: "#ffffff" },
  });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": 'inline; filename="rolfe-qr.svg"',
    },
  });
}

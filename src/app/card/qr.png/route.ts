import QRCode from "qrcode";
import { introUrl } from "@/lib/card";

export const dynamic = "force-static";

// The business card QR code as a large PNG, for anywhere that won't take an SVG.
export async function GET() {
  const png = await QRCode.toBuffer(introUrl, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 1200,
    color: { dark: "#0a0a0a", light: "#ffffff" },
  });
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": 'inline; filename="rolfe-qr.png"',
    },
  });
}

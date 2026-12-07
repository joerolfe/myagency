import sharp from "sharp";
import { qrSvg } from "@/lib/qr";

export const dynamic = "force-static";

// The business card QR code as a large PNG, for anywhere that won't take an SVG.
export async function GET() {
  const svg = await qrSvg();
  const png = await sharp(Buffer.from(svg), { density: 300 }).resize(1200, 1200, { kernel: "nearest" }).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": 'inline; filename="rolfe-qr.png"',
    },
  });
}

import { qrSvg } from "@/lib/qr";

export const dynamic = "force-static";

// The business card QR code (with its play button) as an SVG: sharp at any size, for print.
export async function GET() {
  return new Response(await qrSvg(), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": 'inline; filename="rolfe-qr.svg"',
    },
  });
}

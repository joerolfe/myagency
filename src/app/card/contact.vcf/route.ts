import { vcard } from "@/lib/card";

export const dynamic = "force-static";

// "Save contact" on the business card: opens straight into the phone's contacts app.
export function GET() {
  return new Response(vcard(), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="Joseph-Rolfe.vcf"',
    },
  });
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Referral Scheme — Earn 10%",
  description:
    "Know a business that needs a website or automations? Refer them to Rolfe Brand Scaling and earn 10% of their first payment.",
};

export default function ReferralsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

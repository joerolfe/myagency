import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Referral Scheme — Earn 10%",
  description:
    "Know a business that needs a website or business system? Refer them to Rolfe Brand Scaling and earn 10% of their build price.",
};

export default function ReferralsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

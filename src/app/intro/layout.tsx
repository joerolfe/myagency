import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Welcome",
  // Only reached from the business card QR code: keep it out of search results.
  robots: { index: false, follow: true },
};

export default function IntroLayout({ children }: { children: React.ReactNode }) {
  return children;
}

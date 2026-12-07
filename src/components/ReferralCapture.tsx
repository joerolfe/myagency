"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { normaliseCode, rememberVisitorCode } from "@/lib/referral";

/**
 * Remembers a ?ref= referral code from the address bar, on whatever page someone lands,
 * so the contact form can send it with their enquiry. Renders nothing.
 */
export default function ReferralCapture() {
  const pathname = usePathname();
  useEffect(() => {
    const code = normaliseCode(new URLSearchParams(window.location.search).get("ref"));
    if (code) rememberVisitorCode(code);
  }, [pathname]);
  return null;
}

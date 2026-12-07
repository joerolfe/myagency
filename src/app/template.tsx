"use client";

import { usePathname } from "next/navigation";

/**
 * Re-mounts on every navigation, so the curtain plays each time a page arrives.
 * Skipped on the homepage (it has its own intro loader) and on the demo sites,
 * which are embedded as previews.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showCurtain = pathname !== "/" && pathname !== "/intro" && !pathname.startsWith("/demo");

  return (
    <>
      {showCurtain && <div className="page-curtain" aria-hidden="true" />}
      {children}
    </>
  );
}

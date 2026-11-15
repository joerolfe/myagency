"use client";

import { useEffect, useState } from "react";

const QUERY = "(max-width: 767px), (pointer: coarse)";

/**
 * True on phones and other touch devices. Used to switch off the heavier scroll-driven
 * effects there, so the site stays smooth on small screens and older hardware.
 * Always false on the server and on the first client render, then updates.
 */
export default function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

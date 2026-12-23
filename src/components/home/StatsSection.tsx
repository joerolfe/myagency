"use client";

import { useEffect, useRef } from "react";
import { PACKAGES } from "@/lib/pricing";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// A stat with `text` shows that word as it is; the rest count up on desktop.
const stats: { prefix?: string; value: number; suffix: string; label: string; text?: string }[] = [
  { prefix: "£", value: PACKAGES.small.upfront, suffix: "", label: "Websites from" },
  { value: 48, suffix: "hr", label: "Website demo turnaround" },
  { value: 100, suffix: "%", label: "Free demo, no commitment" },
  { value: 0, suffix: "", text: "Agreed", label: "Go-live date, before we start" },
];

export default function StatsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const numbersRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    // Phones keep the finished numbers the page was rendered with: no count-up, no fade-in.
    if (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) return;

    stats.forEach((stat, i) => {
      const el = numbersRef.current[i];
      if (el && !stat.text) el.textContent = `${stat.prefix ?? ""}0${stat.suffix}`;
    });

    const ctx = gsap.context(() => {
      stats.forEach((stat, i) => {
        const el = numbersRef.current[i];
        if (!el || stat.text) return;

        const obj = { val: 0 };
        gsap.to(obj, {
          val: stat.value,
          duration: 2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${stat.prefix ?? ""}${Math.round(obj.val)}${stat.suffix}`;
          },
        });
      });

      gsap.from(".stat-card", {
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="px-6 py-16 md:py-28"
      style={{ background: "#0a0a0a", borderTop: "1px solid rgba(201,168,76,0.2)" }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 md:gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card text-center">
            <div
              className="font-black leading-none mb-2"
              style={{
                fontFamily: "var(--font-geist-sans), sans-serif",
                fontSize: "clamp(36px, 5vw, 64px)",
                color: "#c9a84c",
                letterSpacing: "-0.03em",
              }}
            >
              <span ref={(el) => { numbersRef.current[i] = el; }}>
                {stat.text ?? `${stat.prefix ?? ""}${stat.value.toLocaleString("en-GB")}${stat.suffix}`}
              </span>
            </div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase" style={{ color: "#a0a0a0" }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

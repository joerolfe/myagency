"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "motion/react";
import Reveal from "@/components/Reveal";
import useIsMobile from "@/lib/useIsMobile";

const STATEMENT: { text: string; gold?: boolean }[] = [
  { text: "We" },
  { text: "don’t" },
  { text: "build" },
  { text: "average" },
  { text: "websites." },
  { text: "We" },
  { text: "build" },
  { text: "digital", gold: true },
  { text: "assets", gold: true },
  { text: "that" },
  { text: "convert." },
];

/** One word of the statement — lights up as the scroll passes its slice of the range. */
function Word({
  children,
  progress,
  range,
  gold,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  gold?: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span
      data-still
      className="inline-block"
      style={{ opacity, marginRight: "0.24em", color: gold ? "#c9a84c" : undefined }}
    >
      {children}
    </motion.span>
  );
}

export default function StatementSection() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Phones get the statement fully lit, without the scroll-linked fill.
  const reduceMotion = useReducedMotion();
  const lite = useIsMobile();
  const still = reduceMotion || lite;

  // The statement fills in word by word as it travels up the viewport.
  const { scrollYProgress } = useScroll({
    target: headingRef,
    offset: ["start 0.9", "end 0.45"],
  });

  const scrollTo = (hash: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="pt-24 md:pt-44 pb-16 md:pb-20 px-6 text-center" style={{ background: "#0a0a0a" }}>
      <div className="max-w-5xl mx-auto">
        <h2
          ref={headingRef}
          className="font-semibold text-white"
          style={{
            fontFamily: "var(--font-geist-sans), sans-serif",
            fontSize: "clamp(30px, 5.2vw, 76px)",
            letterSpacing: "-0.045em",
            lineHeight: 1.04,
            textWrap: "balance",
          }}
        >
          {STATEMENT.map((w, i) => {
            if (still) {
              return (
                <span key={i} className="inline-block" style={{ marginRight: "0.24em", color: w.gold ? "#c9a84c" : undefined }}>
                  {w.text}
                </span>
              );
            }
            const start = i / STATEMENT.length;
            const end = Math.min(1, start + 2.5 / STATEMENT.length);
            return (
              <Word key={i} progress={scrollYProgress} range={[start, end]} gold={w.gold}>
                {w.text}
              </Word>
            );
          })}
        </h2>

        <Reveal delay={0.05}>
          <p
            className="mt-8 md:mt-10 mx-auto max-w-2xl leading-relaxed"
            style={{ color: "rgba(255,255,255,0.5)", fontSize: "clamp(14px, 1.2vw, 17px)" }}
          >
            Every site we build is engineered to attract leads, build trust, and
            turn visitors into paying customers — for local businesses ready to grow.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#work"
            onClick={scrollTo("#work")}
            className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full font-semibold text-sm transition-transform duration-300 hover:scale-[1.03]"
            style={{ background: "#c9a84c", color: "#0a0a0a" }}
          >
            See All Projects
            <span
              className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 transition-transform duration-300 group-hover:rotate-45"
              style={{ background: "#0a0a0a" }}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path d="M4 12L12 4M12 4H6M12 4V10" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>

          <a
            href="#pricing"
            onClick={scrollTo("#pricing")}
            className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full font-semibold text-sm border transition-transform duration-300 hover:scale-[1.03]"
            style={{ borderColor: "rgba(255,255,255,0.25)", color: "white" }}
          >
            Our Services
            <span
              className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 border transition-transform duration-300 group-hover:rotate-45"
              style={{ borderColor: "rgba(255,255,255,0.25)" }}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path d="M4 12L12 4M12 4H6M12 4V10" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

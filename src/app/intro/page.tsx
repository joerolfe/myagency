"use client";

import { useEffect, useRef, useState } from "react";
import { introVideo } from "@/lib/card";

/**
 * Where the business card QR code lands: the intro video plays full-screen, then the
 * site opens. Skippable at any point. If the phone won't autoplay (iOS Low Power Mode
 * does this), it waits for a tap instead; if the video can't load, it goes straight on.
 */
export default function IntroPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  // replace(), so the back button from the site doesn't land on the video again.
  const goToSite = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => window.location.replace("/"), 450);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Try with sound first. Browsers allow that only once the visitor has tapped something
    // (e.g. "Play intro" on the card); straight from a QR scan they refuse, so fall back to
    // muted, and failing that wait for a tap.
    video.muted = false;
    video
      .play()
      .then(() => setMuted(false))
      .catch(() => {
        video.muted = true;
        video.play().catch(() => setBlocked(true));
      });
  }, []);

  // Tapping play is a gesture, so this time it can start with sound.
  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    setBlocked(false);
    video.muted = false;
    setMuted(false);
    video.play().catch(goToSite);
  };

  // While muted, a tap anywhere on the video turns the sound on.
  const unmute = () => {
    const video = videoRef.current;
    if (!video || !video.muted) return;
    video.muted = false;
    setMuted(false);
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <main className="fixed inset-0 z-[100000] bg-[#0a0a0a] overflow-hidden select-none">
      <video
        ref={videoRef}
        src={introVideo.src}
        poster={introVideo.poster}
        muted
        playsInline
        preload="auto"
        onClick={unmute}
        onEnded={goToSite}
        onError={goToSite}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgress(v.currentTime / v.duration);
        }}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Top bar: logo, sound, skip */}
      <div
        className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pb-10"
        style={{ paddingTop: "max(20px, env(safe-area-inset-top))", background: "linear-gradient(to bottom, rgba(10,10,10,0.7), transparent)" }}
      >
        <span className="font-black text-white text-[22px] leading-none" style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "-0.04em" }}>
          Rolfe<span style={{ color: "#c9a84c" }}>.</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            // Phones must start the video muted, so while it is, say plainly that there's sound.
            className={`h-10 flex items-center justify-center gap-2 rounded-full border bg-black/30 text-white ${
              muted ? "px-4 border-[#c9a84c]/60 text-[12px] font-black tracking-[0.1em] uppercase" : "w-10 border-white/25"
            }`}
          >
            {muted ? (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="m23 9-6 6M17 9l6 6" /></svg>
                Tap for sound
              </>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
            )}
          </button>
          <button
            type="button"
            onClick={goToSite}
            className="h-10 px-4 flex items-center gap-2 rounded-full border border-white/25 bg-black/30 text-white text-[12px] font-black tracking-[0.14em] uppercase"
          >
            Skip
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M1 6h10M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      {/* Autoplay blocked: wait for a tap */}
      {blocked && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/40">
          <button
            type="button"
            onClick={play}
            aria-label="Play video"
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ background: "#c9a84c", boxShadow: "0 0 60px rgba(201,168,76,0.4)" }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#0a0a0a"><path d="M8 5v14l11-7z" /></svg>
          </button>
          <button type="button" onClick={goToSite} className="text-[12px] font-black tracking-[0.18em] uppercase text-white/70 underline underline-offset-4">
            Go straight to the site
          </button>
        </div>
      )}

      {/* Progress */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        <div className="h-full origin-left" style={{ background: "#c9a84c", transform: `scaleX(${progress})` }} />
      </div>

      {/* Fade to black as it hands over to the site */}
      <div
        className="absolute inset-0 bg-[#0a0a0a] pointer-events-none transition-opacity duration-[450ms]"
        style={{ opacity: leaving ? 1 : 0 }}
      />
    </main>
  );
}

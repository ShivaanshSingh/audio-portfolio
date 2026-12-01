"use client";

import React, { useEffect, useRef, useState } from "react";

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setProgress(pct);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#6E44FF] via-[#9D7BFF] to-[#D8B4FE] transition-[width] duration-100"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`${visible ? "reveal-visible" : "reveal-hidden"} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Layered depth parallax backdrop ("Into the Jungle" layered spatial motion),
 * strictly tuned to Deep Obsidian, Electric Lavender, and Muted Violet.
 */
export function ParallaxAuraLayers() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrollY(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Far layer: soft electric lavender nebula */}
      <div
        className="absolute -top-48 left-1/2 h-[540px] w-[760px] -translate-x-1/2 rounded-full blur-[140px]"
        style={{
          transform: `translate3d(-50%, ${scrollY * -0.06}px, 0)`,
          background:
            "radial-gradient(circle, rgba(157,123,255,0.2) 0%, rgba(110,68,255,0.07) 48%, transparent 72%)",
        }}
      />

      {/* Mid layer: blooming orbital arc left */}
      <div
        className="animate-bloom-breathe absolute top-36 -left-24 h-72 w-72 rounded-full border border-[rgba(183,148,244,0.08)]"
        style={{
          transform: `translate3d(0, ${scrollY * -0.14}px, 0)`,
        }}
      />

      {/* Fore layer: subtle geometric quarter-arc right */}
      <div
        className="absolute top-64 -right-20 h-64 w-64 rounded-[48px] border border-[rgba(157,123,255,0.09)] bg-[#6E44FF]/[0.03]"
        style={{
          transform: `translate3d(0, ${scrollY * -0.22}px, 0) rotate(${
            12 + scrollY * 0.02
          }deg)`,
        }}
      />
    </div>
  );
}

const BLOCK_CONFIGS = [
  {
    bg: "linear-gradient(135deg, #9D7BFF 0%, #6E44FF 100%)",
    anim: "animate-twirl-cw",
    delay: "0s",
    freq: 261.63,
    inner: "circle",
  },
  {
    bg: "linear-gradient(135deg, #D8B4FE 0%, #9D7BFF 100%)",
    anim: "animate-twirl-ccw",
    delay: "0.4s",
    freq: 329.63,
    inner: "ring",
  },
  {
    bg: "#161221",
    anim: "animate-pivot-pulse",
    delay: "0.8s",
    freq: 392.0,
    inner: "diamond",
  },
  {
    bg: "linear-gradient(135deg, #6E44FF 0%, #2E1065 100%)",
    anim: "animate-twirl-cw",
    delay: "1.2s",
    freq: 440.0,
    inner: "pill",
  },
  {
    bg: "linear-gradient(135deg, #F5F3FF 0%, #D8B4FE 100%)",
    anim: "animate-twirl-ccw",
    delay: "1.6s",
    freq: 523.25,
    inner: "dot",
  },
] as const;

/**
 * ILLO-inspired seamless twirling kinetic geometric blocks reimagined in
 * Electric Lavender, Muted Violet, Analog Glow, and Dark Plum.
 */
export function KineticSoundBlocks({ isPlaying }: { isPlaying: boolean }) {
  const [boostedIdx, setBoostedIdx] = useState<number | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  const playChime = (freq: number, idx: number) => {
    setBoostedIdx(idx);
    window.setTimeout(() => setBoostedIdx((cur) => (cur === idx ? null : cur)), 550);

    if (typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.48);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto mt-9 flex w-fit items-center gap-3 sm:gap-4 rounded-full border border-[rgba(183,148,244,0.14)] bg-[#161221]/60 px-4 py-2.5 backdrop-blur-md">
      {BLOCK_CONFIGS.map((block, idx) => {
        const isBoosted = boostedIdx === idx;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => playChime(block.freq, idx)}
            aria-label={`Trigger harmonic block ${idx + 1}`}
            style={{
              background: block.bg,
              animationDelay: block.delay,
              animationDuration: isPlaying ? "4.5s" : undefined,
            }}
            className={`${block.anim} relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border border-[rgba(183,148,244,0.28)] shadow-[0_6px_18px_rgba(0,0,0,0.35)] transition-transform duration-300 apple-ease hover:scale-110 cursor-pointer ${
              isBoosted ? "scale-125 ring-2 ring-[#D8B4FE]" : ""
            }`}
          >
            {block.inner === "circle" && (
              <span className="h-3 w-3 rounded-full bg-[#0B0910]/45" />
            )}
            {block.inner === "ring" && (
              <span className="h-3.5 w-3.5 rounded-full border-2 border-[#0B0910]/55" />
            )}
            {block.inner === "diamond" && (
              <span className="h-3 w-3 rotate-45 rounded-[2px] bg-[#9D7BFF]" />
            )}
            {block.inner === "pill" && (
              <span className="h-1.5 w-4 rounded-full bg-[#D8B4FE]" />
            )}
            {block.inner === "dot" && (
              <span className="h-2.5 w-2.5 rounded-full bg-[#6E44FF]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Radio } from "lucide-react";

interface NavbarProps {
  onAmbientChange?: (active: boolean) => void;
  showSectionAnchors?: boolean;
}

export function Navbar({
  onAmbientChange,
  showSectionAnchors = true,
}: NavbarProps) {
  const [ambientOn, setAmbientOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscsRef = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    return () => {
      oscsRef.current.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleAmbient = () => {
    const next = !ambientOn;
    setAmbientOn(next);
    onAmbientChange?.(next);

    if (typeof window === "undefined") return;

    if (next) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        if (!ctxRef.current) {
          const ctx = new AudioCtx();
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 540;

          const gain = ctx.createGain();
          gain.gain.value = 0.0001;

          filter.connect(gain);
          gain.connect(ctx.destination);

          // Warm Dm9 analog drone chord
          const freqs = [146.83, 220.0, 261.63, 329.63];
          const oscs = freqs.map((freq, idx) => {
            const osc = ctx.createOscillator();
            osc.type = idx % 2 === 0 ? "sine" : "triangle";
            osc.frequency.value = freq;
            osc.detune.value = (idx - 1.5) * 4;
            osc.connect(filter);
            osc.start();
            return osc;
          });

          ctxRef.current = ctx;
          masterGainRef.current = gain;
          oscsRef.current = oscs;
        }

        if (ctxRef.current.state === "suspended") {
          ctxRef.current.resume().catch(() => {});
        }
        if (masterGainRef.current && ctxRef.current) {
          masterGainRef.current.gain.setTargetAtTime(
            0.06,
            ctxRef.current.currentTime,
            0.4
          );
        }
      } catch {
        // ignore audio context errors
      }
    } else if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        0.0001,
        ctxRef.current.currentTime,
        0.3
      );
    }
  };

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-[1320px] px-4 sm:px-8">
      <div className="glass-plum mx-auto flex h-13 max-w-4xl items-center justify-between rounded-full px-3 sm:px-5 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
        {/* Producer Monogram / Name */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#F5F3FF]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#9D7BFF]/15 border border-[#9D7BFF]/40 font-mono text-[11px] font-semibold text-[#D8B4FE] transition-transform duration-300 apple-ease group-hover:scale-105">
            SS
          </span>
          <span className="tracking-tight">Shivaansh Singh</span>
        </Link>

        {/* 3 Simple Links */}
        <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-[#948EA3]">
          <Link
            href={showSectionAnchors ? "#work" : "/#work"}
            className="transition-colors duration-200 hover:text-[#F5F3FF]"
          >
            Work
          </Link>
          <Link
            href={showSectionAnchors ? "#studio" : "/#studio"}
            className="transition-colors duration-200 hover:text-[#F5F3FF]"
          >
            Studio
          </Link>
          <Link
            href={showSectionAnchors ? "#contact" : "/#contact"}
            className="transition-colors duration-200 hover:text-[#F5F3FF]"
          >
            Contact
          </Link>
        </nav>

        {/* Subtle Ambient Audio Toggle */}
        <button
          type="button"
          onClick={toggleAmbient}
          aria-pressed={ambientOn}
          title="Toggle ambient analog pad"
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-all duration-300 apple-ease cursor-pointer ${
            ambientOn
              ? "border-[#9D7BFF]/60 bg-[#9D7BFF]/20 text-[#F5F3FF] shadow-[0_0_20px_rgba(157,123,255,0.28)]"
              : "border-[rgba(183,148,244,0.18)] bg-white/[0.03] text-[#948EA3] hover:border-[rgba(183,148,244,0.35)] hover:text-[#F5F3FF]"
          }`}
        >
          <Radio className={`h-3.5 w-3.5 ${ambientOn ? "text-[#9D7BFF]" : ""}`} />
          <span className="hidden sm:inline">{ambientOn ? "AMB ON" : "AMBIENT"}</span>
        </button>
      </div>
    </header>
  );
}

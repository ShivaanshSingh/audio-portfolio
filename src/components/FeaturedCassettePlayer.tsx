"use client";

import React from "react";
import { Pause, Play } from "lucide-react";
import type { AudioGig } from "@/types/audio";
import { formatTime } from "@/lib/synthPreview";

interface FeaturedCassettePlayerProps {
  track: AudioGig;
  isActive: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  onTogglePlay: (track: AudioGig) => void;
}

const WAVEFORM_HEIGHTS = [
  28, 52, 74, 42, 88, 62, 36, 94, 68, 48, 82, 55, 32, 90, 72, 44, 84, 58, 38,
  92, 64, 46, 76, 50, 34, 70, 44, 26,
];

function TapeSpool({ spinning }: { spinning: boolean }) {
  return (
    <div
      className={`relative flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(183,148,244,0.3)] bg-[#0B0910] ${
        spinning ? "animate-reel" : ""
      }`}
    >
      <span className="h-3 w-3 rounded-full border border-[#9D7BFF]/60 bg-[#161221]" />
      <span className="absolute top-1 h-1.5 w-0.5 rounded-full bg-[#D8B4FE]/70" />
      <span className="absolute bottom-1 h-1.5 w-0.5 rounded-full bg-[#D8B4FE]/70" />
      <span className="absolute left-1 h-0.5 w-1.5 rounded-full bg-[#D8B4FE]/70" />
      <span className="absolute right-1 h-0.5 w-1.5 rounded-full bg-[#D8B4FE]/70" />
    </div>
  );
}

export function FeaturedCassettePlayer({
  track,
  isActive,
  isPlaying,
  isBuffering,
  currentTime,
  onTogglePlay,
}: FeaturedCassettePlayerProps) {
  const playingThis = isActive && isPlaying;
  const elapsed = isActive ? currentTime : 0;

  return (
    <div className="glass-plum relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl p-5 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55),0_0_60px_rgba(110,68,255,0.12)] transition-transform duration-500 apple-ease hover:border-[rgba(183,148,244,0.3)]">
      {/* Subtle analog glow behind deck */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full blur-3xl"
        style={{ background: "rgba(157, 123, 255, 0.14)" }}
      />

      {/* Top cassette metadata strip */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(183,148,244,0.12)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#9D7BFF] shadow-[0_0_10px_#9D7BFF]" />
          <span className="font-mono text-[11px] tracking-[0.14em] text-[#D8B4FE] uppercase">
            Featured Release · Side A
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#948EA3]">
          {track.bpm ? `${track.bpm} BPM` : "118 BPM"} ·{" "}
          {track.musicalKey ?? "F#m"} · 24-BIT / 48KHZ
        </span>
      </div>

      {/* Main Cassette / Vinyl Deck Body */}
      <div className="relative mt-5 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Tape Reels + Title */}
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onTogglePlay(track)}
            aria-label={playingThis ? `Pause ${track.title}` : `Play ${track.title}`}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#9D7BFF] text-[#0B0910] shadow-[0_0_28px_rgba(157,123,255,0.45)] transition-all duration-300 apple-ease hover:scale-105 hover:bg-[#D8B4FE] cursor-pointer"
          >
            {isActive && isBuffering ? (
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="buffer-step h-1.5 w-1.5 rounded-full bg-[#0B0910]" />
                <span className="buffer-step h-1.5 w-1.5 rounded-full bg-[#0B0910]" />
                <span className="buffer-step h-1.5 w-1.5 rounded-full bg-[#0B0910]" />
              </span>
            ) : playingThis ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 translate-x-[1px] fill-current" />
            )}
          </button>

          <div className="min-w-0">
            <h2 className="truncate text-lg sm:text-xl font-semibold tracking-tight text-[#F5F3FF]">
              {track.title}
            </h2>
            <p className="mt-0.5 truncate text-xs sm:text-sm text-[#948EA3]">
              {track.subGenre}
              {track.priceTag ? ` · ${track.priceTag}` : ""}
            </p>
          </div>
        </div>

        {/* Right: Vintage Tape Deck Window */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[rgba(183,148,244,0.16)] bg-[#0B0910]/80 px-4 py-2.5 sm:justify-end">
          <TapeSpool spinning={playingThis && !isBuffering} />
          <div className="h-6 w-12 rounded-md border border-[rgba(183,148,244,0.16)] bg-[#161221] flex items-center justify-center">
            <span className="font-mono text-[10px] tracking-widest text-[#D8B4FE]">
              {playingThis ? "REC/PL" : "TAPE"}
            </span>
          </div>
          <TapeSpool spinning={playingThis && !isBuffering} />
        </div>
      </div>

      {/* Live Animated Waveform Visualizer */}
      <div className="relative mt-6 flex items-center gap-3">
        <span className="w-10 font-mono text-[11px] tabular-nums text-[#948EA3]">
          {formatTime(elapsed)}
        </span>

        <div
          aria-hidden="true"
          className="flex h-12 flex-1 items-center justify-between gap-1 px-1"
        >
          {WAVEFORM_HEIGHTS.map((h, i) => {
            const pct = (i / WAVEFORM_HEIGHTS.length) * 100;
            const progressPct =
              track.durationSec > 0 ? (elapsed / track.durationSec) * 100 : 0;
            const isPast = isActive && pct <= progressPct;

            return (
              <span
                key={i}
                className={`w-1 sm:w-1.5 rounded-full transition-colors duration-300 ${
                  playingThis && !isBuffering
                    ? "wave-bar-active"
                    : "wave-bar-idle"
                }`}
                style={{
                  height: `${h}%`,
                  animationDelay: `${(i % 7) * 0.11}s`,
                  backgroundColor: isPast
                    ? "#D8B4FE"
                    : playingThis
                    ? "#9D7BFF"
                    : "rgba(157, 123, 255, 0.35)",
                }}
              />
            );
          })}
        </div>

        <span className="w-10 text-right font-mono text-[11px] tabular-nums text-[#948EA3]">
          {formatTime(track.durationSec)}
        </span>
      </div>
    </div>
  );
}

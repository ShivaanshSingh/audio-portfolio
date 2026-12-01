"use client";

import React from "react";
import { Pause, Play } from "lucide-react";
import type { AudioGig, GigCategory } from "@/types/audio";
import { formatTime } from "@/lib/synthPreview";

interface DiscographyListProps {
  tracks: AudioGig[];
  activeTrackId: string | null;
  isPlaying: boolean;
  isBuffering: boolean;
  onSelectTrack: (track: AudioGig) => void;
}

const ROLE_BY_CATEGORY: Record<GigCategory, string> = {
  "cinematic-scores": "Scored · Cinematic",
  "hip-hop-beats": "Produced · Hip Hop Beat",
  "sound-design": "Designed · SFXs",
  "personal-profit": "Produced · Personal Profit",
  freelance: "Mixed & Mastered · Freelance",
};

const COVER_STYLES: Record<GigCategory, string> = {
  "personal-profit":
    "from-[#9D7BFF]/45 via-[#6E44FF]/30 to-[#161221]",
  freelance:
    "from-[#D8B4FE]/40 via-[#9D7BFF]/25 to-[#161221]",
  "cinematic-scores":
    "from-[#6E44FF]/50 via-[#2E1065]/60 to-[#0B0910]",
  "hip-hop-beats":
    "from-[#9D7BFF]/55 via-[#4C1D95]/40 to-[#0B0910]",
  "sound-design":
    "from-[#D8B4FE]/35 via-[#6E44FF]/35 to-[#161221]",
};

export function DiscographyList({
  tracks,
  activeTrackId,
  isPlaying,
  isBuffering,
  onSelectTrack,
}: DiscographyListProps) {
  return (
    <div className="glass-plum overflow-hidden rounded-3xl">
      {/* Column Header (desktop) */}
      <div className="hidden grid-cols-[44px_1fr_200px_150px_56px] items-center gap-4 border-b border-[rgba(183,148,244,0.12)] px-6 py-3.5 font-mono text-[11px] tracking-wider text-[#948EA3] uppercase md:grid">
        <span>#</span>
        <span>Title</span>
        <span>Role / Section</span>
        <span>Specs</span>
        <span className="text-right">Play</span>
      </div>

      <div className="divide-y divide-[rgba(183,148,244,0.1)]">
        {tracks.map((track, idx) => {
          const isActive = activeTrackId === track.id;
          const playingThis = isActive && isPlaying;
          const bufferingThis = isActive && isBuffering;
          const trackNo = (idx + 1).toString().padStart(2, "0");

          return (
            <div
              key={track.id}
              onClick={() => onSelectTrack(track)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectTrack(track);
                }
              }}
              className={`group grid cursor-pointer grid-cols-[32px_1fr_auto] items-center gap-3 px-4 py-3.5 transition-all duration-300 apple-ease sm:px-6 md:grid-cols-[44px_1fr_200px_150px_56px] md:gap-4 ${
                isActive
                  ? "bg-[#9D7BFF]/[0.09]"
                  : "hover:bg-white/[0.03]"
              }`}
            >
              {/* Monospace Track Number */}
              <span
                className={`font-mono text-xs tabular-nums ${
                  isActive ? "text-[#D8B4FE] font-semibold" : "text-[#948EA3]"
                }`}
              >
                {trackNo}
              </span>

              {/* Cover Art Thumbnail + Title */}
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[rgba(183,148,244,0.2)] bg-gradient-to-br transition-transform duration-500 apple-ease group-hover:scale-105 ${
                    COVER_STYLES[track.category]
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-[5px] border border-[#D8B4FE]/55 bg-[#0B0910]/40 transition-transform duration-500 apple-ease group-hover:rotate-45 group-hover:rounded-full ${
                      playingThis ? "animate-twirl-cw" : ""
                    }`}
                  />
                  {playingThis && !bufferingThis && (
                    <span className="absolute inset-0 flex items-center justify-center bg-[#0B0910]/45">
                      <span className="flex h-3.5 items-end gap-0.5">
                        <span className="wave-bar-active h-3.5 w-0.5 rounded-full bg-[#D8B4FE]" />
                        <span
                          className="wave-bar-active h-3.5 w-0.5 rounded-full bg-[#9D7BFF]"
                          style={{ animationDelay: "0.2s" }}
                        />
                        <span
                          className="wave-bar-active h-3.5 w-0.5 rounded-full bg-[#D8B4FE]"
                          style={{ animationDelay: "0.35s" }}
                        />
                      </span>
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p
                      className={`truncate text-sm font-medium transition-colors ${
                        isActive ? "text-[#D8B4FE]" : "text-[#F5F3FF]"
                      }`}
                    >
                      {track.title}
                    </p>
                    {track.priceTag && (
                      <span className="hidden rounded-full border border-[rgba(183,148,244,0.2)] bg-[#9D7BFF]/10 px-2 py-0.5 font-mono text-[10px] text-[#D8B4FE] lg:inline-block">
                        {track.priceTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#948EA3]">
                    {track.subGenre}
                    {track.clientOrProject ? ` · ${track.clientOrProject}` : ""}
                  </p>
                </div>
              </div>

              {/* Role / Category */}
              <div className="hidden md:block">
                <span className="inline-flex rounded-full border border-[rgba(183,148,244,0.16)] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#D8B4FE]">
                  {ROLE_BY_CATEGORY[track.category]}
                </span>
              </div>

              {/* Monospace Specs */}
              <div className="hidden font-mono text-xs tabular-nums text-[#948EA3] md:flex md:items-center md:gap-2">
                <span>{track.bpm ? `${track.bpm} BPM` : "—"}</span>
                {track.musicalKey && track.musicalKey !== "N/A" && (
                  <span>· {track.musicalKey}</span>
                )}
                <span>· {formatTime(track.durationSec)}</span>
              </div>

              {/* Inline Play / Pause Trigger */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTrack(track);
                  }}
                  aria-label={
                    playingThis ? `Pause ${track.title}` : `Play ${track.title}`
                  }
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 apple-ease cursor-pointer ${
                    isActive
                      ? "border-[#9D7BFF] bg-[#9D7BFF] text-[#0B0910] shadow-[0_0_20px_rgba(157,123,255,0.4)]"
                      : "border-[rgba(183,148,244,0.2)] bg-white/[0.04] text-[#F5F3FF] group-hover:border-[#9D7BFF]/60 group-hover:bg-[#9D7BFF]/20"
                  }`}
                >
                  {bufferingThis ? (
                    <span className="flex items-center gap-0.5" aria-hidden="true">
                      <span className="buffer-step h-1 w-1 rounded-full bg-current" />
                      <span className="buffer-step h-1 w-1 rounded-full bg-current" />
                      <span className="buffer-step h-1 w-1 rounded-full bg-current" />
                    </span>
                  ) : playingThis ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

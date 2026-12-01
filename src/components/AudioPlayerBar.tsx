"use client";

import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import type { AudioGig } from "@/types/audio";
import { GIG_CATEGORIES } from "@/lib/demoData";
import { formatTime } from "@/lib/synthPreview";

interface AudioPlayerBarProps {
  track: AudioGig | null;
  isPlaying: boolean;
  isBuffering?: boolean;
  currentTime: number;
  duration: number;
  isMuted: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

export function AudioPlayerBar({
  track,
  isPlaying,
  isBuffering = false,
  currentTime,
  duration,
  isMuted,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleMute,
  onClose,
}: AudioPlayerBarProps) {
  if (!track) return null;

  const categoryLabel =
    GIG_CATEGORIES.find((c) => c.id === track.category)?.shortLabel ??
    track.category;
  const total = duration > 0 ? duration : track.durationSec;
  const progressPct = total > 0 ? Math.min(100, (currentTime / total) * 100) : 0;

  return (
    <div className="fixed inset-x-0 bottom-4 z-50 mx-auto max-w-3xl px-4">
      <div className="glass-plum rounded-2xl px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(110,68,255,0.18)]">
        <div className="flex items-center justify-between gap-4">
          {/* Track info */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#9D7BFF] text-[#0B0910] shadow-[0_0_20px_rgba(157,123,255,0.45)] transition-transform duration-300 apple-ease hover:scale-105 hover:bg-[#D8B4FE] cursor-pointer"
            >
              {isBuffering ? (
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  <span className="buffer-step h-1.5 w-1.5 rounded-full bg-[#0B0910]" />
                  <span className="buffer-step h-1.5 w-1.5 rounded-full bg-[#0B0910]" />
                  <span className="buffer-step h-1.5 w-1.5 rounded-full bg-[#0B0910]" />
                </span>
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 translate-x-[1px] fill-current" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-[#F5F3FF]">
                  {track.title}
                </p>
                <span className="hidden rounded-full border border-[rgba(183,148,244,0.2)] bg-[#9D7BFF]/15 px-2 py-0.5 font-mono text-[10px] text-[#D8B4FE] sm:inline-block">
                  {categoryLabel}
                </span>
              </div>
              <p className="truncate font-mono text-[11px] text-[#948EA3]">
                {isBuffering
                  ? "BUFFERING SIGNAL..."
                  : `${track.subGenre}${track.bpm ? ` · ${track.bpm} BPM` : ""}${
                      !track.audioUrl ? " · ANALOG PREVIEW" : ""
                    }`}
              </p>
            </div>
          </div>

          {/* Transport controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="rounded-full p-2 text-[#948EA3] transition-colors hover:bg-white/[0.06] hover:text-[#F5F3FF] cursor-pointer"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next track"
              className="rounded-full p-2 text-[#948EA3] transition-colors hover:bg-white/[0.06] hover:text-[#F5F3FF] cursor-pointer"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="hidden rounded-full p-2 text-[#948EA3] transition-colors hover:bg-white/[0.06] hover:text-[#F5F3FF] sm:inline-flex cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close player"
              className="rounded-full p-2 text-[#948EA3] transition-colors hover:bg-white/[0.06] hover:text-[#F5F3FF] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrubber */}
        <div className="mt-2.5 flex items-center gap-3">
          <span className="w-9 font-mono text-[11px] tabular-nums text-[#948EA3]">
            {formatTime(currentTime)}
          </span>
          <div
            role="slider"
            aria-label="Seek audio"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Math.floor(currentTime)}
            tabIndex={0}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(
                0,
                Math.min(1, (e.clientX - rect.left) / rect.width)
              );
              onSeek(ratio * total);
            }}
            className="relative h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/[0.08]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6E44FF] via-[#9D7BFF] to-[#D8B4FE] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="w-9 text-right font-mono text-[11px] tabular-nums text-[#948EA3]">
            {formatTime(total)}
          </span>
        </div>
      </div>
    </div>
  );
}

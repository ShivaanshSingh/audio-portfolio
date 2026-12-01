"use client";

import { Play, Pause } from "lucide-react";
import type { AudioGig } from "@/types/audio";
import { formatTime } from "@/lib/synthPreview";

interface GigCardProps {
  gig: AudioGig;
  isActive: boolean;
  isPlaying: boolean;
  isBuffering?: boolean;
  onSelectTrack: (gig: AudioGig) => void;
}

export function GigCard({
  gig,
  isActive,
  isPlaying,
  isBuffering = false,
  onSelectTrack,
}: GigCardProps) {
  const currentlyPlaying = isActive && isPlaying;
  const currentlyBuffering = isActive && isBuffering;

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl bg-bg-surface p-5 ${
        isActive ? "retro-card-active bg-bg-surface-hover" : "retro-card"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3.5">
            <button
              type="button"
              onClick={() => onSelectTrack(gig)}
              aria-label={
                currentlyPlaying ? `Pause ${gig.title}` : `Play ${gig.title}`
              }
              className={`retro-btn mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl cursor-pointer ${
                isActive
                  ? "bg-accent-primary text-white dark:text-[#120b24]"
                  : "bg-accent-soft text-accent-primary group-hover:bg-accent-primary group-hover:text-white dark:group-hover:text-[#120b24]"
              }`}
            >
              {currentlyBuffering ? (
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  <span className="buffer-block h-1.5 w-1.5 rounded-xs bg-current" />
                  <span className="buffer-block h-1.5 w-1.5 rounded-xs bg-current" />
                  <span className="buffer-block h-1.5 w-1.5 rounded-xs bg-current" />
                </span>
              ) : currentlyPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 translate-x-[1px] fill-current" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-base font-semibold text-text-primary font-display">
                  {gig.title}
                </h3>
                {currentlyPlaying && !currentlyBuffering && (
                  <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                    <span className="eq-bar h-3 w-0.5 rounded-xs bg-accent-primary" />
                    <span className="eq-bar h-3 w-0.5 rounded-xs bg-accent-primary" />
                    <span className="eq-bar h-3 w-0.5 rounded-xs bg-accent-primary" />
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-text-secondary">
                {gig.subGenre}
                {gig.clientOrProject ? ` · ${gig.clientOrProject}` : ""}
              </p>
            </div>
          </div>

          {gig.priceTag && (
            <span className="shrink-0 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1 text-[11px] font-semibold text-accent-primary">
              {gig.priceTag}
            </span>
          )}
        </div>

        <p className="mt-3.5 text-sm leading-relaxed text-text-secondary">
          {gig.description}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3.5">
        <div className="flex flex-wrap gap-1.5">
          {gig.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2.5 font-mono text-[11px] tabular-nums text-text-muted">
          {gig.bpm && <span>{gig.bpm} BPM</span>}
          {gig.musicalKey && gig.musicalKey !== "N/A" && (
            <span>{gig.musicalKey}</span>
          )}
          <span>{formatTime(gig.durationSec)}</span>
        </div>
      </div>
    </article>
  );
}

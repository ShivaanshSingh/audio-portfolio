"use client";

import React, { useEffect, useRef, useState } from "react";
import type { AudioGig } from "@/types/audio";

interface RetroPadMatrixProps {
  activeTrack: AudioGig | null;
  isPlaying: boolean;
  isBuffering: boolean;
}

const KNOB_COUNT = 8;
const COLS = 8;

// Default aesthetic step pattern inspired by a retro sampler matrix
const INITIAL_PATTERN: number[][] = [
  [0, 0, 2, 0, 0, 0, 1, 0],
  [0, 1, 0, 0, 2, 0, 0, 0],
  [1, 0, 0, 1, 0, 0, 1, 0],
  [0, 0, 0, 0, 2, 0, 0, 1],
  [2, 0, 1, 0, 0, 1, 0, 0],
];

const SCALE_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export function RetroPadMatrix({
  activeTrack,
  isPlaying,
  isBuffering,
}: RetroPadMatrixProps) {
  const [grid, setGrid] = useState<number[][]>(INITIAL_PATTERN);
  const [playStep, setPlayStep] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const bpm = activeTrack?.bpm && activeTrack.bpm > 40 ? activeTrack.bpm : 110;
    const intervalMs = (60 / bpm / 2) * 1000;
    const id = window.setInterval(() => {
      setPlayStep((prev) => (prev + 1) % COLS);
    }, isPlaying ? intervalMs : 420);
    return () => window.clearInterval(id);
  }, [isPlaying, activeTrack?.bpm]);

  const triggerBlip = (col: number, row: number) => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = row < 2 ? "triangle" : "sine";
      const baseFreq = SCALE_NOTES[col % SCALE_NOTES.length];
      osc.frequency.setValueAtTime(
        baseFreq * (row === 0 ? 1.5 : row === 4 ? 0.5 : 1),
        ctx.currentTime
      );
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {
      // ignore audio context blocks
    }
  };

  const togglePad = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((rowArr, ri) =>
        ri === r
          ? rowArr.map((val, ci) => (ci === c ? (val === 0 ? 2 : 0) : val))
          : rowArr
      )
    );
    triggerBlip(c, r);
  };

  return (
    <div
      aria-label="Interactive retro sampler pad art"
      className="retro-card select-none rounded-2xl bg-bg-surface p-4 sm:p-5"
    >
      {/* Top Rotary Knobs Row */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-full border border-border-strong bg-accent-primary shadow-[2px_2px_0px_var(--shadow-retro)]" />
          <span className="h-3.5 w-3.5 rounded-full border border-border-strong bg-bg-secondary shadow-[2px_2px_0px_var(--shadow-retro)]" />
        </div>
        <div className="flex items-center gap-2">
          {Array.from({ length: KNOB_COUNT }).map((_, i) => (
            <span
              key={i}
              className="relative h-3.5 w-3.5 rounded-full border border-border-strong bg-bg-secondary shadow-[1.5px_1.5px_0px_var(--shadow-retro)]"
            >
              <span
                className="absolute left-1/2 top-0.5 h-1.5 w-[1.5px] -translate-x-1/2 rounded-full bg-accent-primary"
                style={{ transform: `rotate(${(i - 3) * 28}deg)`, transformOrigin: "bottom center" }}
              />
            </span>
          ))}
        </div>
      </div>

      {/* Main Chassis Body: Left Faders + Center LCD & Pad Grid + Right Function Blocks */}
      <div className="grid grid-cols-[24px_1fr_32px] gap-3">
        {/* Left Vertical Fader Tracks */}
        <div className="flex flex-col justify-between gap-2">
          <div className="h-12 rounded-md border border-border-subtle bg-accent-soft p-1">
            <div className="h-3 w-full rounded-sm bg-accent-primary" />
          </div>
          <div className="flex flex-1 gap-1">
            <div className="relative flex-1 rounded-md border border-border-subtle bg-bg-secondary">
              <div
                className="absolute inset-x-0.5 h-3 rounded-sm bg-accent-primary transition-all duration-300"
                style={{ top: isPlaying ? "24%" : "58%" }}
              />
            </div>
            <div className="relative flex-1 rounded-md border border-border-subtle bg-bg-secondary">
              <div
                className="absolute inset-x-0.5 h-3 rounded-sm bg-border-strong transition-all duration-300"
                style={{ top: isPlaying ? "48%" : "30%" }}
              />
            </div>
          </div>
        </div>

        {/* Center LCD Screen + Pad Matrix */}
        <div className="space-y-3">
          {/* Retro LCD Readout */}
          <div
            className="flex items-center justify-between rounded-lg border border-border-strong px-3 py-2.5 font-mono text-[11px]"
            style={{ backgroundColor: "var(--lcd-bg)", color: "var(--lcd-fg)" }}
          >
            <div className="min-w-0">
              <p className="truncate font-semibold tracking-wider uppercase">
                {isBuffering
                  ? "BUFFERING STREAM..."
                  : activeTrack
                  ? activeTrack.title
                  : "VELVET-808 // STANDBY"}
              </p>
              <p className="mt-0.5 text-[10px] opacity-80">
                {activeTrack
                  ? `${activeTrack.bpm ?? 110} BPM · ${activeTrack.musicalKey ?? "Cm"} · ${
                      isPlaying ? "PLAYING" : "PAUSED"
                    }`
                  : "CLICK PADS TO JAM · PRESS PLAY"}
              </p>
            </div>

            <div className="flex h-5 items-end gap-1 pl-2">
              {isBuffering ? (
                <>
                  <span className="buffer-block h-2.5 w-2 rounded-xs bg-current" />
                  <span className="buffer-block h-2.5 w-2 rounded-xs bg-current" />
                  <span className="buffer-block h-2.5 w-2 rounded-xs bg-current" />
                </>
              ) : (
                <>
                  <span
                    className={`w-1 rounded-xs bg-current ${
                      isPlaying ? "eq-bar h-4" : "h-1.5 opacity-40"
                    }`}
                  />
                  <span
                    className={`w-1 rounded-xs bg-current ${
                      isPlaying ? "eq-bar h-5" : "h-2.5 opacity-60"
                    }`}
                  />
                  <span
                    className={`w-1 rounded-xs bg-current ${
                      isPlaying ? "eq-bar h-3" : "h-1.5 opacity-40"
                    }`}
                  />
                  <span
                    className={`w-1 rounded-xs bg-current ${
                      isPlaying ? "eq-bar h-4" : "h-2 opacity-50"
                    }`}
                  />
                </>
              )}
            </div>
          </div>

          {/* 8x5 Interactive Pad Matrix */}
          <div className="grid grid-cols-8 gap-1.5">
            {grid.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const isColumnActive = c === playStep;
                const isLit = cell === 2 || (isColumnActive && cell === 1);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => togglePad(r, c)}
                    aria-label={`Pad row ${r + 1} col ${c + 1}`}
                    className="h-5 w-full rounded-[4px] border border-border-subtle transition-all duration-150 cursor-pointer hover:scale-105"
                    style={{
                      backgroundColor: isLit
                        ? "var(--pad-hot)"
                        : isColumnActive
                        ? "var(--pad-mid)"
                        : r >= 3
                        ? "var(--accent-soft)"
                        : "var(--pad-idle)",
                      opacity: isColumnActive && !isLit ? 0.85 : 1,
                    }}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Right Side Transport & Scene Buttons */}
        <div className="flex flex-col justify-between gap-1.5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className={`rounded-[4px] border border-border-subtle transition-colors ${
                idx === 0
                  ? "h-6 bg-accent-primary"
                  : idx === 1
                  ? "h-5 bg-accent-soft"
                  : "flex-1 bg-bg-secondary"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/RetroAnimations";

interface BentoPhilosophyProps {
  isPlaying: boolean;
}

const KNOB_MODES = [
  { label: "WARM", deg: -50, hz: "120 Hz +2dB" },
  { label: "CRISP", deg: -15, hz: "12 kHz +1.5dB" },
  { label: "PUNCH", deg: 20, hz: "60 Hz +3dB" },
  { label: "TAPE", deg: 55, hz: "4% THD" },
];

const FILTER_MODES = [
  { id: "TAPE", desc: "30 IPS Studer A800" },
  { id: "HALL", desc: "Lexicon 224 Plate" },
  { id: "MODULAR", desc: "Prophet-6 / Eurorack" },
] as const;

export function BentoPhilosophy({ isPlaying }: BentoPhilosophyProps) {
  const [knobIdx, setKnobIdx] = useState(1);
  const [vuHover, setVuHover] = useState(false);
  const [filterIdx, setFilterIdx] = useState(0);

  const knob = KNOB_MODES[knobIdx];
  const vuActive = isPlaying || vuHover;

  return (
    <section
      id="studio"
      className="scroll-mt-20 bg-[#F8F7FA] py-20 text-[#0B0910] sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8">
        <ScrollReveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#6E44FF] uppercase">
                Sonic Philosophy & Gear
              </p>
              <h2 className="display-tight mt-2 text-3xl font-semibold text-[#0B0910] sm:text-5xl">
                Precision software.
                <br />
                Analog soul.
              </h2>
            </div>

            <Link
              href="/studio"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#0B0910]/12 bg-white px-4 py-2 text-xs font-medium text-[#0B0910] shadow-xs transition-all duration-300 apple-ease hover:border-[#6E44FF]/50 hover:text-[#6E44FF]"
            >
              Manage Firebase Catalog
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </ScrollReveal>

        {/* 3-Card Apple-Style Bento Grid */}
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {/* Card 1: Beat Production + Interactive Rotary Knob */}
          <ScrollReveal delayMs={40}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#0B0910]/[0.08] bg-white p-7 shadow-[0_12px_40px_rgba(11,9,16,0.04)] transition-transform duration-500 apple-ease hover:-translate-y-1">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium text-[#6E44FF]">
                    01 / PRODUCTION
                  </span>
                  <span className="font-mono text-[11px] text-[#645E73]">
                    {knob.hz}
                  </span>
                </div>
                <h3 className="display-tight mt-4 text-xl font-semibold text-[#0B0910]">
                  Beat Production
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C556B]">
                  Hip hop instrumentals and commercial releases built with
                  hand-layered 808s, MPC swing, and analog synth textures ready
                  for personal profit licensing.
                </p>
              </div>

              {/* Rotary Knob Micro-Interaction */}
              <div className="mt-8 flex items-center justify-between rounded-2xl bg-[#F8F7FA] p-4 border border-[#0B0910]/[0.06]">
                <div>
                  <p className="font-mono text-[10px] tracking-wider text-[#645E73] uppercase">
                    Analog Color
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[#0B0910]">
                    {knob.label}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setKnobIdx((p) => (p + 1) % KNOB_MODES.length)}
                  aria-label="Rotate analog color knob"
                  className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-[#0B0910]/15 bg-white shadow-sm transition-transform duration-300 apple-ease hover:scale-105 cursor-pointer"
                >
                  <span
                    className="absolute inset-1.5 rounded-full bg-gradient-to-b from-[#F8F7FA] to-[#E9E4F5] border border-[#0B0910]/10 transition-transform duration-500 apple-ease"
                    style={{ transform: `rotate(${knob.deg}deg)` }}
                  >
                    <span className="mx-auto mt-1 block h-2.5 w-0.5 rounded-full bg-[#6E44FF]" />
                  </span>
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Card 2: Vocal Mixing & Mastering + Interactive VU Meter */}
          <ScrollReveal delayMs={100}>
            <div
              onMouseEnter={() => setVuHover(true)}
              onMouseLeave={() => setVuHover(false)}
              className="flex h-full flex-col justify-between rounded-3xl border border-[#0B0910]/[0.08] bg-white p-7 shadow-[0_12px_40px_rgba(11,9,16,0.04)] transition-transform duration-500 apple-ease hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium text-[#6E44FF]">
                    02 / FREELANCE
                  </span>
                  <span className="font-mono text-[11px] text-[#645E73]">
                    -14 LUFS
                  </span>
                </div>
                <h3 className="display-tight mt-4 text-xl font-semibold text-[#0B0910]">
                  Vocal Mixing & Mastering
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C556B]">
                  Surgical vocal chains, dynamic headroom control, and warm bus
                  compression tailored for independent artists and freelance
                  releases.
                </p>
              </div>

              {/* Retro VU Meter Micro-Interaction */}
              <div className="mt-8 rounded-2xl border border-[#0B0910]/[0.06] bg-[#161221] p-4 text-[#F5F3FF]">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#948EA3]">
                  <span>-20</span>
                  <span>-7</span>
                  <span>-3</span>
                  <span className="text-[#9D7BFF]">0 VU</span>
                  <span className="text-[#D8B4FE]">+3</span>
                </div>

                <div className="relative mt-2 h-10 overflow-hidden">
                  {/* Arc scale */}
                  <div className="mx-auto h-16 w-40 rounded-t-full border-t border-x border-[rgba(183,148,244,0.28)]" />
                  {/* Needle */}
                  <div
                    className="absolute bottom-0 left-1/2 h-9 w-0.5 origin-bottom rounded-full bg-[#9D7BFF] shadow-[0_0_10px_#9D7BFF] transition-transform duration-700 apple-ease"
                    style={{
                      transform: `translateX(-50%) rotate(${
                        vuActive ? "24deg" : "-36deg"
                      })`,
                    }}
                  />
                  <div className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1 rounded-full bg-[#D8B4FE]" />
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Card 3: Sound Design & Scoring + Signal Chain Switch */}
          <ScrollReveal delayMs={160}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#0B0910]/[0.08] bg-white p-7 shadow-[0_12px_40px_rgba(11,9,16,0.04)] transition-transform duration-500 apple-ease hover:-translate-y-1">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium text-[#6E44FF]">
                    03 / SCORING & FX
                  </span>
                  <span className="font-mono text-[11px] text-[#645E73]">
                    48 kHz / 24-bit
                  </span>
                </div>
                <h3 className="display-tight mt-4 text-xl font-semibold text-[#0B0910]">
                  Sound Design & Scoring
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C556B]">
                  Cinematic orchestral hybrids, felt piano cues, and custom
                  spatial foley crafted for short films, trailers, and
                  interactive worlds.
                </p>
              </div>

              {/* Hardware Chain Toggle Strip */}
              <div className="mt-8 rounded-2xl border border-[#0B0910]/[0.06] bg-[#F8F7FA] p-3">
                <div className="grid grid-cols-3 gap-1.5">
                  {FILTER_MODES.map((m, i) => {
                    const active = filterIdx === i;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setFilterIdx(i)}
                        className={`rounded-xl py-2 font-mono text-[10px] font-semibold transition-all duration-300 apple-ease cursor-pointer ${
                          active
                            ? "bg-[#6E44FF] text-white shadow-sm"
                            : "bg-white text-[#5C556B] hover:text-[#0B0910]"
                        }`}
                      >
                        {m.id}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-center font-mono text-[11px] text-[#645E73]">
                  Chain: {FILTER_MODES[filterIdx].desc}
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

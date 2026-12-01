"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Disc3, ArrowUpRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useIsClient } from "@/components/ThemeProvider";
import { FeaturedCassettePlayer } from "@/components/FeaturedCassettePlayer";
import { DiscographyList } from "@/components/DiscographyList";
import { BentoPhilosophy } from "@/components/BentoPhilosophy";
import { AudioPlayerBar } from "@/components/AudioPlayerBar";
import {
  KineticSoundBlocks,
  ParallaxAuraLayers,
  ScrollProgressBar,
  ScrollReveal,
} from "@/components/RetroAnimations";
import { DEMO_GIGS, GIG_CATEGORIES } from "@/lib/demoData";
import { fetchGigs, submitBookingInquiry } from "@/lib/gigsService";
import { SynthPreviewEngine } from "@/lib/synthPreview";
import type { AudioGig, GigCategory } from "@/types/audio";

type FilterValue = "all" | GigCategory;

const STUDIO_EMAIL = "hello@shivaanshsingh.audio";

export function PortfolioView() {
  const isClient = useIsClient();
  const [gigs, setGigs] = useState<AudioGig[]>(DEMO_GIGS);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [dataSource, setDataSource] = useState<"firebase" | "demo">("demo");
  const [activeCategory, setActiveCategory] = useState<FilterValue>("all");

  // Audio player state
  const [activeTrack, setActiveTrack] = useState<AudioGig | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  // Contact / clipboard state
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showBriefForm, setShowBriefForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState("Hip Hop Beat / Lease");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SynthPreviewEngine | null>(null);
  const synthTickerRef = useRef<number | null>(null);
  const bufferTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchGigs().then(({ gigs: loaded, source }) => {
      if (!mounted) return;
      setGigs(loaded);
      setDataSource(source);
      setLoadingCatalog(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    synthRef.current = new SynthPreviewEngine();
    const audio = new Audio();
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onEnded = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("ended", onEnded);
      synthRef.current?.stop();
      if (synthTickerRef.current) window.clearInterval(synthTickerRef.current);
      if (bufferTimerRef.current) window.clearTimeout(bufferTimerRef.current);
    };
  }, []);

  const stopAllPlayback = () => {
    audioRef.current?.pause();
    synthRef.current?.stop();
    if (synthTickerRef.current) {
      window.clearInterval(synthTickerRef.current);
      synthTickerRef.current = null;
    }
    if (bufferTimerRef.current) {
      window.clearTimeout(bufferTimerRef.current);
      bufferTimerRef.current = null;
    }
  };

  const startTrackPlayback = (track: AudioGig, startAt = 0) => {
    stopAllPlayback();
    setActiveTrack(track);
    setDuration(track.durationSec);
    setCurrentTime(startAt);
    setIsPlaying(true);
    setIsBuffering(true);

    if (track.audioUrl && audioRef.current) {
      audioRef.current.src = track.audioUrl;
      audioRef.current.currentTime = startAt;
      audioRef.current.muted = isMuted;
      audioRef.current.play().catch(() => {
        setIsPlaying(false);
        setIsBuffering(false);
      });
    } else {
      bufferTimerRef.current = window.setTimeout(() => {
        setIsBuffering(false);
        synthRef.current?.setMuted(isMuted);
        synthRef.current?.start(track);
        synthTickerRef.current = window.setInterval(() => {
          setCurrentTime((prev) => {
            if (prev + 1 >= track.durationSec) {
              stopAllPlayback();
              setIsPlaying(false);
              return 0;
            }
            return prev + 1;
          });
        }, 1000);
      }, 240);
    }
  };

  const handleSelectTrack = (gig: AudioGig) => {
    if (activeTrack?.id === gig.id) {
      handleTogglePlay();
      return;
    }
    startTrackPlayback(gig, 0);
  };

  const handleTogglePlay = () => {
    if (!activeTrack) return;
    if (isPlaying) {
      stopAllPlayback();
      setIsPlaying(false);
      setIsBuffering(false);
    } else {
      startTrackPlayback(activeTrack, currentTime);
    }
  };

  const visibleGigs = useMemo(() => {
    if (activeCategory === "all") return gigs;
    return gigs.filter((g) => g.category === activeCategory);
  }, [gigs, activeCategory]);

  const featuredTrack = useMemo(
    () => gigs.find((g) => g.featured) ?? gigs[0] ?? DEMO_GIGS[0],
    [gigs]
  );

  const handleNext = () => {
    if (!activeTrack || visibleGigs.length === 0) return;
    const idx = visibleGigs.findIndex((g) => g.id === activeTrack.id);
    const nextTrack = visibleGigs[(idx + 1) % visibleGigs.length];
    startTrackPlayback(nextTrack, 0);
  };

  const handlePrev = () => {
    if (!activeTrack || visibleGigs.length === 0) return;
    const idx = visibleGigs.findIndex((g) => g.id === activeTrack.id);
    const prevTrack =
      visibleGigs[(idx - 1 + visibleGigs.length) % visibleGigs.length];
    startTrackPlayback(prevTrack, 0);
  };

  const handleSeek = (time: number) => {
    if (!activeTrack) return;
    setCurrentTime(time);
    if (activeTrack.audioUrl && audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
    synthRef.current?.setMuted(next);
  };

  const handleClosePlayer = () => {
    stopAllPlayback();
    setIsPlaying(false);
    setIsBuffering(false);
    setActiveTrack(null);
    setCurrentTime(0);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitting(true);
    setSubmittedNote(null);

    try {
      const res = await submitBookingInquiry({
        name: name.trim(),
        email: email.trim(),
        serviceType,
        message: message.trim(),
      });
      setName("");
      setEmail("");
      setMessage("");
      setSubmittedNote(
        res.savedTo === "firebase"
          ? "Brief saved to Firebase. Expect a reply within 24 hours."
          : "Brief received (Demo mode — connect Firebase in .env.local to store inquiries)."
      );
    } catch {
      setSubmittedNote("Could not send brief right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isClient) {
    return <div suppressHydrationWarning className="min-h-screen bg-[#0B0910]" />;
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0B0910] text-[#F5F3FF]">
      <ScrollProgressBar />

      {/* Subtle Analog Film-Grain Overlay */}
      <div aria-hidden="true" className="film-grain" />

      {/* Multi-layered Depth Parallax Aura */}
      <ParallaxAuraLayers />

      <Navbar />

      {/* 1. Spacious Centered Hero */}
      <section className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#9D7BFF]/55 bg-[#9D7BFF]/15 px-4 py-1.5 font-mono text-xs font-medium tracking-wide text-[#F5F3FF] shadow-[0_0_28px_rgba(157,123,255,0.28)]">
            <Sparkles className="h-3.5 w-3.5 text-[#D8B4FE]" />
            <span>
              Shivaansh Singh{" "}
              <span className="text-[#D8B4FE]">- Audio Producer</span>
            </span>
          </div>

          <h1 className="display-tight mt-7 text-4xl font-semibold text-[#F5F3FF] sm:text-6xl lg:text-[68px] leading-[1.04]">
            Crafted in silence.
            <br />
            <span className="bg-gradient-to-r from-[#D8B4FE] via-[#9D7BFF] to-[#6E44FF] bg-clip-text text-transparent">
              Felt at volume.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base text-[#948EA3] sm:text-lg">
            Personal beat releases, freelance mixing & mastering, cinematic
            scores, and hip hop instrumentals.
          </p>

          {/* Interactive Twirling Kinetic Blocks */}
          <KineticSoundBlocks isPlaying={isPlaying} />
        </div>

        {/* Tactile Featured Cassette / Glass Player Card */}
        <div className="mt-12 sm:mt-14">
          <FeaturedCassettePlayer
            track={featuredTrack}
            isActive={activeTrack?.id === featuredTrack.id}
            isPlaying={isPlaying}
            isBuffering={isBuffering}
            currentTime={currentTime}
            onTogglePlay={handleSelectTrack}
          />
        </div>
      </section>

      {/* 2. Selected Discography (Apple Music-inspired Interactive Tracklist) */}
      <section
        id="work"
        className="relative z-10 scroll-mt-24 mx-auto w-full max-w-[1320px] px-5 pb-24 sm:px-8 sm:pb-32"
      >
        <ScrollReveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#9D7BFF] uppercase">
                Selected Discography
              </p>
              <h2 className="display-tight mt-2 text-3xl font-semibold text-[#F5F3FF] sm:text-4xl">
                Produced works & gigs
              </h2>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-[#948EA3]">
              <Disc3 className="h-3.5 w-3.5 text-[#9D7BFF]" />
              <span>
                {loadingCatalog
                  ? "SYNCING CATALOG..."
                  : dataSource === "firebase"
                    ? "FIREBASE CONNECTED"
                    : "DEMO CATALOG"}
              </span>
            </div>
          </div>

          {/* Minimal Filter Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-300 apple-ease cursor-pointer ${activeCategory === "all"
                  ? "bg-[#F5F3FF] text-[#0B0910]"
                  : "border border-[rgba(183,148,244,0.16)] bg-[#161221]/60 text-[#948EA3] hover:border-[rgba(183,148,244,0.35)] hover:text-[#F5F3FF]"
                }`}
            >
              All ({gigs.length})
            </button>
            {GIG_CATEGORIES.map((cat) => {
              const count = gigs.filter((g) => g.category === cat.id).length;
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-300 apple-ease cursor-pointer ${selected
                      ? "bg-[#F5F3FF] text-[#0B0910]"
                      : "border border-[rgba(183,148,244,0.16)] bg-[#161221]/60 text-[#948EA3] hover:border-[rgba(183,148,244,0.35)] hover:text-[#F5F3FF]"
                    }`}
                >
                  {cat.shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80} className="mt-8">
          <DiscographyList
            tracks={visibleGigs}
            activeTrackId={activeTrack?.id ?? null}
            isPlaying={isPlaying}
            isBuffering={isBuffering}
            onSelectTrack={handleSelectTrack}
          />
        </ScrollReveal>
      </section>

      {/* 3. Sonic Philosophy & Gear (Soft Off-White Editorial Contrast Bento Grid) */}
      <BentoPhilosophy isPlaying={isPlaying} />

      {/* 4. Minimal Contact / Booking Footer */}
      <footer
        id="contact"
        className="relative z-10 scroll-mt-20 bg-[#0B0910] pt-24 pb-32 text-[#F5F3FF]"
      >
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8">
          <ScrollReveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#9D7BFF] uppercase">
                Booking & Licensing
              </p>
              <h2 className="display-tight mt-3 text-3xl font-semibold text-[#F5F3FF] sm:text-5xl">
                Let’s shape your next record.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#948EA3]">
                Available for beat leases, custom film scores, and freelance mix
                & master sessions.
              </p>

              {/* Direct Email Copy-to-Clipboard + Brief Toggle */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#F5F3FF] px-5 py-2.5 text-sm font-medium text-[#0B0910] transition-transform duration-300 apple-ease hover:scale-[1.03] cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-[#6E44FF]" />
                      <span>Copied {STUDIO_EMAIL}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>{STUDIO_EMAIL}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowBriefForm((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-full border border-[rgba(183,148,244,0.25)] bg-[#161221] px-5 py-2.5 text-sm font-medium text-[#F5F3FF] transition-colors hover:border-[#9D7BFF] cursor-pointer"
                >
                  {showBriefForm ? "Hide Project Brief" : "Send Project Brief"}
                </button>
              </div>
            </div>

            {showBriefForm && (
              <form
                onSubmit={handleInquirySubmit}
                className="glass-plum mx-auto mt-10 max-w-xl space-y-4 rounded-3xl p-6 sm:p-7"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[rgba(183,148,244,0.18)] bg-[#0B0910]/70 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder-[#948EA3] outline-none focus:border-[#9D7BFF]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full rounded-xl border border-[rgba(183,148,244,0.18)] bg-[#0B0910]/70 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder-[#948EA3] outline-none focus:border-[#9D7BFF]"
                  />
                </div>

                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-xl border border-[rgba(183,148,244,0.18)] bg-[#0B0910]/70 px-3.5 py-2.5 text-sm text-[#F5F3FF] outline-none focus:border-[#9D7BFF]"
                >
                  <option>Cinematic Scores</option>
                  <option>Hip Hop Beats</option>
                  <option>SFXs &amp; Sound Design</option>
                  <option>Personal Profit / Exclusive</option>
                  <option>Freelance Mixing &amp; Mastering</option>
                </select>

                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share BPM, reference tracks, or timeline..."
                  className="w-full rounded-xl border border-[rgba(183,148,244,0.18)] bg-[#0B0910]/70 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder-[#948EA3] outline-none focus:border-[#9D7BFF]"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-[#9D7BFF] px-5 py-2 text-sm font-medium text-[#0B0910] transition-opacity hover:bg-[#D8B4FE] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Sending..." : "Submit Brief"}
                  </button>
                  {submittedNote && (
                    <span className="text-xs text-[#D8B4FE]">{submittedNote}</span>
                  )}
                </div>
              </form>
            )}

            {/* Streaming Links & Copyright */}
            <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[rgba(183,148,244,0.12)] pt-8 text-xs text-[#948EA3] sm:flex-row">
              <p className="font-mono">© 2026 Shivaansh Singh. All rights reserved.</p>

              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="https://open.spotify.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F3FF]"
                >
                  Spotify <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href="https://music.apple.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F3FF]"
                >
                  Apple Music <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#F5F3FF]"
                >
                  YouTube <ArrowUpRight className="h-3 w-3" />
                </a>
                <Link
                  href="/studio"
                  className="font-mono text-[#D8B4FE] transition-colors hover:text-[#F5F3FF]"
                >
                  /studio
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </footer>

      <AudioPlayerBar
        track={activeTrack}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        currentTime={currentTime}
        duration={duration}
        isMuted={isMuted}
        onTogglePlay={handleTogglePlay}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={handleSeek}
        onToggleMute={handleToggleMute}
        onClose={handleClosePlayer}
      />
    </div>
  );
}

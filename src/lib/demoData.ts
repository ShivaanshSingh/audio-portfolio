import type { AudioGig, CategoryMeta } from "@/types/audio";

export const MAX_MANAGED_GIGS = 5;

export const GIG_CATEGORIES: CategoryMeta[] = [
  {
    id: "cinematic-scores",
    label: "Cinematic Scores",
    shortLabel: "Cinematic Scores",
    description:
      "Atmospheric orchestral hybrids, analog synth tension, and emotional cues crafted for film, trailers, and games.",
  },
  {
    id: "hip-hop-beats",
    label: "Hip Hop Beats",
    shortLabel: "Hip Hop Beats",
    description:
      "Hard-hitting 808s, dusty boom bap chops, and nocturnal melodic trap instrumentals ready for vocalists.",
  },
  {
    id: "sound-design",
    label: "SFXs & Sound Design",
    shortLabel: "SFXs",
    description:
      "Custom foley, risers, impacts, modular textures, UI micro-sounds, and spatial audio effects.",
  },
  {
    id: "personal-profit",
    label: "Creation for Personal Profit",
    shortLabel: "Personal Profit",
    description:
      "Original beat leases, sample packs, and streaming-ready releases built for licensing and direct monetization.",
  },
  {
    id: "freelance",
    label: "Freelance Work",
    shortLabel: "Freelance",
    description:
      "Tailored mixing, mastering, vocal production, and bespoke audio branding delivered for independent clients.",
  },
];

export const DEMO_GIGS: AudioGig[] = [
  {
    id: "cs-1",
    title: "Glass Cathedrals",
    category: "cinematic-scores",
    subGenre: "Hybrid Orchestral Score",
    description:
      "Solo cello ostinato swelling into Prophet-6 brass pads and distant sub impacts for a sci-fi short film.",
    durationSec: 215,
    bpm: 74,
    musicalKey: "Dm",
    priceTag: "$250 Cue / Custom",
    clientOrProject: "Short Film: Orbit Zero",
    audioUrl: "",
    featured: true,
    tags: ["Strings", "Analog Synth", "Trailer"],
    createdAt: 1732800000000,
  },
  {
    id: "hh-1",
    title: "Amethyst 808",
    category: "hip-hop-beats",
    subGenre: "Dark Melodic Trap Beat",
    description:
      "Detuned bell arps, crisp triplet hi-hats, and clipped Spinz 808s with open pocket for verses.",
    durationSec: 152,
    bpm: 142,
    musicalKey: "C#m",
    priceTag: "$35 Lease / $199 Excl.",
    clientOrProject: "Beat Catalog",
    audioUrl: "",
    tags: ["Trap", "808", "Dark"],
    createdAt: 1732700000000,
  },
  {
    id: "sfx-1",
    title: "Prism SFX & Foley Suite",
    category: "sound-design",
    subGenre: "SFXs / Game & Trailer Audio",
    description:
      "Crystalline UI clicks, sub-bass risers, cinematic whooshes, and spatial ambience loops for apps and films.",
    durationSec: 95,
    bpm: 100,
    musicalKey: "N/A",
    priceTag: "$45 SFX Pack",
    clientOrProject: "Indie App & Trailer Kit",
    audioUrl: "",
    tags: ["SFXs", "Foley", "Spatial"],
    createdAt: 1732600000000,
  },
  {
    id: "pp-1",
    title: "Lavender Haze Pack (Vol. 02)",
    category: "personal-profit",
    subGenre: "Analog Loops & Stems",
    description:
      "Royalty-free 24-bit analog synth and textured Rhodes loops packaged for producers and sync licensing.",
    durationSec: 138,
    bpm: 118,
    musicalKey: "F#m",
    priceTag: "$39 Pack",
    clientOrProject: "Direct Store Release",
    audioUrl: "",
    tags: ["Royalty-Free", "Stems", "Analog"],
    createdAt: 1732500000000,
  },
  {
    id: "fl-1",
    title: "Nocturne EP — Full Mix & Master",
    category: "freelance",
    subGenre: "Vocal Mix & Mastering",
    description:
      "Full 5-track mix & master for an indie R&B vocalist; warm tape saturation, surgical de-essing, -14 LUFS.",
    durationSec: 192,
    bpm: 88,
    musicalKey: "Am",
    priceTag: "$120 / Track",
    clientOrProject: "Mira Vance (Client Gig)",
    audioUrl: "",
    tags: ["Mixing", "Mastering", "Vocals"],
    createdAt: 1732400000000,
  },
];

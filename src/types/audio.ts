export type GigCategory =
  | "personal-profit"
  | "freelance"
  | "cinematic-scores"
  | "hip-hop-beats"
  | "sound-design";

export interface CategoryMeta {
  id: GigCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export interface AudioGig {
  id: string;
  title: string;
  category: GigCategory;
  subGenre: string;
  description: string;
  durationSec: number;
  bpm?: number;
  musicalKey?: string;
  priceTag?: string; // e.g. "$39 Lease", "Commissioned", "Royalty Split"
  clientOrProject?: string; // e.g. "A24 Indie Short", "Personal Release"
  audioUrl: string; // Firebase Storage URL or empty string for Web Audio preview
  coverColor?: string;
  featured?: boolean;
  tags: string[];
  createdAt: number;
}

export interface BookingInquiry {
  name: string;
  email: string;
  serviceType: string;
  budget?: string;
  message: string;
}

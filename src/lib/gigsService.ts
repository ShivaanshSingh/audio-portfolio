import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEMO_GIGS, MAX_MANAGED_GIGS } from "@/lib/demoData";
import type { AudioGig, BookingInquiry } from "@/types/audio";

const GIGS_COLLECTION = "gigs";
const INQUIRIES_COLLECTION = "inquiries";
const LOCAL_STORAGE_GIGS_KEY = "portfolio_managed_gigs_v2";

export interface StoredInquiry extends BookingInquiry {
  id: string;
  createdAtMs?: number;
}

function mapDocToGig(id: string, data: Record<string, unknown>): AudioGig {
  return {
    id,
    title: String(data.title ?? "Untitled Track"),
    category: (data.category as AudioGig["category"]) ?? "cinematic-scores",
    subGenre: String(data.subGenre ?? ""),
    description: String(data.description ?? ""),
    durationSec: Number(data.durationSec) || 120,
    bpm: data.bpm ? Number(data.bpm) : undefined,
    musicalKey: data.musicalKey ? String(data.musicalKey) : undefined,
    priceTag: data.priceTag ? String(data.priceTag) : undefined,
    clientOrProject: data.clientOrProject
      ? String(data.clientOrProject)
      : undefined,
    audioUrl: String(data.audioUrl ?? ""),
    featured: Boolean(data.featured),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    createdAt: typeof data.createdAt === "number" ? data.createdAt : Date.now(),
  };
}

const MAX_FIRESTORE_INLINE_AUDIO_BYTES = 650 * 1024; // ~650 KB fits safely inside Firestore 1 MB doc limit

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read audio file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Spark Plan ($0/month) compatible audio upload:
 * 1. Uploads to Next.js `/api/upload-audio` -> saves into `public/audio/` (no Blaze Storage needed).
 * 2. If running on a read-only serverless host and file <= 650 KB, embeds directly in Firestore as a Data URL.
 */
async function uploadAudioIfPresent(audioFile?: File | null): Promise<string | null> {
  if (!audioFile) return null;

  try {
    const formData = new FormData();
    formData.append("file", audioFile);
    const res = await fetch("/api/upload-audio", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      const json = (await res.json()) as { url?: string };
      if (json.url) return json.url;
    }
  } catch {
    // fall through to inline/URL fallback
  }

  if (audioFile.size <= MAX_FIRESTORE_INLINE_AUDIO_BYTES) {
    return await fileToDataUrl(audioFile);
  }

  if (!isFirebaseConfigured) {
    return URL.createObjectURL(audioFile);
  }

  throw new Error(
    "Audio upload endpoint is read-only here. Use a clip under 650 KB or paste a direct audio URL."
  );
}

export async function fetchGigs(): Promise<{
  gigs: AudioGig[];
  source: "firebase" | "demo";
  hasFirestoreDocs: boolean;
}> {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, GIGS_COLLECTION), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const firebaseGigs = snapshot.docs.map((d) =>
        mapDocToGig(d.id, d.data() as Record<string, unknown>)
      );

      if (firebaseGigs.length > 0) {
        return {
          gigs: firebaseGigs.slice(0, MAX_MANAGED_GIGS),
          source: "firebase",
          hasFirestoreDocs: true,
        };
      }
      return {
        gigs: DEMO_GIGS,
        source: "firebase",
        hasFirestoreDocs: false,
      };
    } catch (err) {
      console.warn("Firestore read failed, falling back to demo gigs:", err);
    }
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_GIGS_KEY);
      if (raw) {
        const localGigs = JSON.parse(raw) as AudioGig[];
        if (Array.isArray(localGigs) && localGigs.length > 0) {
          return {
            gigs: localGigs.slice(0, MAX_MANAGED_GIGS),
            source: "demo",
            hasFirestoreDocs: false,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  return { gigs: DEMO_GIGS, source: "demo", hasFirestoreDocs: false };
}

function saveLocalGigs(gigs: AudioGig[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      LOCAL_STORAGE_GIGS_KEY,
      JSON.stringify(gigs.slice(0, MAX_MANAGED_GIGS))
    );
  } catch {
    // ignore
  }
}

export async function createGig(
  gigInput: Omit<AudioGig, "id" | "createdAt">,
  audioFile?: File | null
): Promise<AudioGig> {
  const uploadedUrl = await uploadAudioIfPresent(audioFile);
  const audioUrl = uploadedUrl ?? gigInput.audioUrl;

  if (isFirebaseConfigured && db) {
    const createdAt = Date.now();
    const payload = {
      ...gigInput,
      audioUrl,
      createdAt,
      serverCreatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, GIGS_COLLECTION), payload);
    return {
      ...gigInput,
      audioUrl,
      id: docRef.id,
      createdAt,
    };
  }

  const newGig: AudioGig = {
    ...gigInput,
    audioUrl,
    id: `local-${Date.now()}`,
    createdAt: Date.now(),
  };

  const { gigs } = await fetchGigs();
  saveLocalGigs([newGig, ...gigs]);
  return newGig;
}

export async function updateGig(
  id: string,
  gigInput: Omit<AudioGig, "id" | "createdAt">,
  audioFile?: File | null
): Promise<AudioGig> {
  const uploadedUrl = await uploadAudioIfPresent(audioFile);
  const audioUrl = uploadedUrl ?? gigInput.audioUrl;

  if (isFirebaseConfigured && db && !id.startsWith("local-")) {
    const docRef = doc(db, GIGS_COLLECTION, id);
    await updateDoc(docRef, {
      ...gigInput,
      audioUrl,
      updatedAt: serverTimestamp(),
    });
    return {
      ...gigInput,
      audioUrl,
      id,
      createdAt: Date.now(),
    };
  }

  const { gigs } = await fetchGigs();
  const existing = gigs.find((g) => g.id === id);
  const updated: AudioGig = {
    ...gigInput,
    audioUrl,
    id,
    createdAt: existing?.createdAt ?? Date.now(),
  };
  saveLocalGigs(gigs.map((g) => (g.id === id ? updated : g)));
  return updated;
}

export async function seedStarterGigsToFirestore(): Promise<AudioGig[]> {
  if (!isFirebaseConfigured || !db) return DEMO_GIGS;
  const created: AudioGig[] = [];
  for (const demo of DEMO_GIGS.slice(0, MAX_MANAGED_GIGS)) {
    const { id: _ignored, ...rest } = demo;
    void _ignored;
    const docRef = await addDoc(collection(db, GIGS_COLLECTION), {
      ...rest,
      serverCreatedAt: serverTimestamp(),
    });
    created.push({ ...rest, id: docRef.id });
  }
  return created;
}

export async function removeGig(id: string): Promise<void> {
  if (isFirebaseConfigured && db && !id.startsWith("local-")) {
    await deleteDoc(doc(db, GIGS_COLLECTION, id));
    return;
  }

  const { gigs } = await fetchGigs();
  saveLocalGigs(gigs.filter((g) => g.id !== id));
}

export async function submitBookingInquiry(
  inquiry: BookingInquiry
): Promise<{ savedTo: "firebase" | "local" }> {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, INQUIRIES_COLLECTION), {
      ...inquiry,
      createdAt: serverTimestamp(),
    });
    return { savedTo: "firebase" };
  }

  return { savedTo: "local" };
}

export async function fetchInquiries(): Promise<StoredInquiry[]> {
  if (!isFirebaseConfigured || !db) return [];
  try {
    const q = query(
      collection(db, INQUIRIES_COLLECTION),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: d.id,
        name: String(data.name ?? ""),
        email: String(data.email ?? ""),
        serviceType: String(data.serviceType ?? ""),
        budget: data.budget ? String(data.budget) : undefined,
        message: String(data.message ?? ""),
        createdAtMs: ts?.toMillis ? ts.toMillis() : undefined,
      };
    });
  } catch {
    return [];
  }
}

export async function removeInquiry(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(db, INQUIRIES_COLLECTION, id));
}

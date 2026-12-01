"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Database,
  Lock,
  LogOut,
  Mail,
  Music2,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useIsClient } from "@/components/ThemeProvider";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { checkAdminRole, type AdminRoleStatus } from "@/lib/adminAuth";
import { GIG_CATEGORIES, MAX_MANAGED_GIGS } from "@/lib/demoData";
import {
  createGig,
  fetchGigs,
  fetchInquiries,
  removeGig,
  removeInquiry,
  seedStarterGigsToFirestore,
  updateGig,
  type StoredInquiry,
} from "@/lib/gigsService";
import type { AudioGig, GigCategory } from "@/types/audio";

export default function StudioAdminPage() {
  const isClient = useIsClient();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [roleStatus, setRoleStatus] = useState<AdminRoleStatus>({
    isAdmin: !isFirebaseConfigured,
    usertype: !isFirebaseConfigured ? "admin" : null,
    email: null,
  });
  const [checkingRole, setCheckingRole] = useState(false);

  // Auth form
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard tabs
  const [activeTab, setActiveTab] = useState<"gigs" | "inquiries">("gigs");

  // Gigs & Inquiries state
  const [gigs, setGigs] = useState<AudioGig[]>([]);
  const [hasFirestoreDocs, setHasFirestoreDocs] = useState(false);
  const [loadingGigs, setLoadingGigs] = useState(true);
  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  // Edit / Create Gig Form state
  const [editingGigId, setEditingGigId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GigCategory>("cinematic-scores");
  const [subGenre, setSubGenre] = useState("");
  const [description, setDescription] = useState("");
  const [bpm, setBpm] = useState("");
  const [musicalKey, setMusicalKey] = useState("");
  const [durationSec, setDurationSec] = useState("150");
  const [priceTag, setPriceTag] = useState("");
  const [clientOrProject, setClientOrProject] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [featured, setFeatured] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick audio audition inside admin list
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const verifyRole = async (currentUser: User | null) => {
    setCheckingRole(true);
    const result = await checkAdminRole(currentUser);
    setRoleStatus(result);
    setCheckingRole(false);
    return result;
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, async (current) => {
      setUser(current);
      await verifyRole(current);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchGigs().then(({ gigs: loaded, hasFirestoreDocs: hasDocs }) => {
      if (!mounted) return;
      setGigs(loaded);
      setHasFirestoreDocs(hasDocs);
      setLoadingGigs(false);
    });
    return () => {
      mounted = false;
      previewAudioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (!roleStatus.isAdmin || !isFirebaseConfigured) return;
    let mounted = true;
    fetchInquiries().then((list) => {
      if (!mounted) return;
      setInquiries(list);
      setLoadingInquiries(false);
    });
    return () => {
      mounted = false;
    };
  }, [roleStatus.isAdmin]);

  const resetForm = () => {
    setEditingGigId(null);
    setTitle("");
    setCategory("cinematic-scores");
    setSubGenre("");
    setDescription("");
    setBpm("");
    setMusicalKey("");
    setDurationSec("150");
    setPriceTag("");
    setClientOrProject("");
    setTagsInput("");
    setAudioUrl("");
    setFeatured(false);
    setAudioFile(null);
  };

  const startEditGig = (gig: AudioGig) => {
    setEditingGigId(gig.id);
    setTitle(gig.title);
    setCategory(gig.category);
    setSubGenre(gig.subGenre);
    setDescription(gig.description);
    setBpm(gig.bpm ? String(gig.bpm) : "");
    setMusicalKey(gig.musicalKey ?? "");
    setDurationSec(String(gig.durationSec));
    setPriceTag(gig.priceTag ?? "");
    setClientOrProject(gig.clientOrProject ?? "");
    setTagsInput(gig.tags.join(", "));
    setAudioUrl(gig.audioUrl ?? "");
    setFeatured(Boolean(gig.featured));
    setAudioFile(null);
    setStatusMsg(null);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      if (authMode === "signin") {
        await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      } else {
        await createUserWithEmailAndPassword(
          auth,
          loginEmail.trim(),
          loginPassword
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSaveGig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    if (!editingGigId && gigs.length >= MAX_MANAGED_GIGS) {
      setErrorMsg(
        `Maximum of ${MAX_MANAGED_GIGS} gigs reached. Edit an existing gig or delete one first.`
      );
      return;
    }

    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const parsedTags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload: Omit<AudioGig, "id" | "createdAt"> = {
        title: title.trim(),
        category,
        subGenre: subGenre.trim() || "Audio Production",
        description: description.trim(),
        durationSec: Number(durationSec) || 150,
        bpm: bpm ? Number(bpm) : undefined,
        musicalKey: musicalKey.trim() || undefined,
        priceTag: priceTag.trim() || undefined,
        clientOrProject: clientOrProject.trim() || undefined,
        audioUrl: audioUrl.trim(),
        featured,
        tags: parsedTags.length > 0 ? parsedTags : ["Production"],
      };

      if (editingGigId) {
        const updated = await updateGig(editingGigId, payload, audioFile);
        setGigs((prev) => prev.map((g) => (g.id === editingGigId ? updated : g)));
        setStatusMsg(`Updated "${updated.title}" successfully.`);
        resetForm();
      } else {
        const created = await createGig(payload, audioFile);
        setGigs((prev) => [created, ...prev].slice(0, MAX_MANAGED_GIGS));
        setHasFirestoreDocs(true);
        setStatusMsg(`Published "${created.title}" to portfolio.`);
        resetForm();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to save gig. Check Firestore rules & admin usertype."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSeedStarterGigs = async () => {
    setSeeding(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const seeded = await seedStarterGigsToFirestore();
      setGigs(seeded);
      setHasFirestoreDocs(true);
      setStatusMsg(
        "Seeded 5 starter gigs (Cinematic Scores, Hip Hop Beats, SFXs, Personal Profit, Freelance) into Firestore."
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not seed Firestore gigs. Verify Firestore is enabled and usertype is 'admin'."
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleDeleteGig = async (id: string) => {
    setErrorMsg(null);
    try {
      await removeGig(id);
      setGigs((prev) => prev.filter((g) => g.id !== id));
      if (editingGigId === id) resetForm();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete gig.");
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    await removeInquiry(id);
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));
  };

  const togglePreviewAudio = (gig: AudioGig) => {
    if (!gig.audioUrl) return;
    if (previewId === gig.id) {
      previewAudioRef.current?.pause();
      setPreviewId(null);
      return;
    }
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.addEventListener("ended", () => setPreviewId(null));
    }
    previewAudioRef.current.src = gig.audioUrl;
    previewAudioRef.current.play().catch(() => {});
    setPreviewId(gig.id);
  };

  if (!isClient) {
    return <div suppressHydrationWarning className="min-h-screen bg-[#0B0910]" />;
  }

  const inputClass =
    "w-full rounded-xl border border-[rgba(183,148,244,0.18)] bg-[#0B0910]/70 px-3.5 py-2 text-sm text-[#F5F3FF] placeholder-[#948EA3] outline-none transition-colors focus:border-[#9D7BFF]";

  const isSignedIn = !isFirebaseConfigured || Boolean(user);
  const isAdmin = !isFirebaseConfigured || roleStatus.isAdmin;
  const atGigLimit = !editingGigId && gigs.length >= MAX_MANAGED_GIGS;

  return (
    <div className="min-h-screen bg-[#0B0910] text-[#F5F3FF]">
      <div aria-hidden="true" className="film-grain" />
      <Navbar showSectionAnchors={false} />

      <main className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#948EA3] transition-colors hover:text-[#D8B4FE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
            <h1 className="display-tight mt-2 text-3xl font-semibold text-[#F5F3FF]">
              Admin Panel
            </h1>
            <p className="mt-1 text-sm text-[#948EA3]">
              Manage up to {MAX_MANAGED_GIGS} gigs — Cinematic Scores, Hip Hop
              Beats, SFXs, Personal Profit &amp; Freelance work.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="glass-plum inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] text-[#D8B4FE]">
              <Cloud className="h-3.5 w-3.5 text-[#9D7BFF]" />
              {isFirebaseConfigured ? "FIREBASE SPARK READY" : "LOCAL DEMO MODE"}
            </span>

            {isAdmin && (
              <span className="glass-plum inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] text-[#D8B4FE]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#9D7BFF]" />
                USERTYPE: ADMIN · {gigs.length}/{MAX_MANAGED_GIGS} GIGS
              </span>
            )}

            {user && auth && (
              <button
                type="button"
                onClick={() => signOut(auth!)}
                className="glass-plum inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs text-[#948EA3] hover:text-[#F5F3FF] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            )}
          </div>
        </div>

        {!authReady || checkingRole ? (
          <div className="mt-12 font-mono text-xs text-[#948EA3]">
            VERIFYING ADMIN SESSION...
          </div>
        ) : !isSignedIn ? (
          /* Step 1: Email / Password Firebase Auth */
          <form
            onSubmit={handleAuthSubmit}
            className="glass-plum mx-auto mt-12 max-w-md space-y-4 rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3FF]">
                <Lock className="h-4 w-4 text-[#9D7BFF]" />
                {authMode === "signin"
                  ? "Admin Sign In"
                  : "Create Admin Auth Account"}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthMode((m) => (m === "signin" ? "signup" : "signin"));
                  setAuthError(null);
                }}
                className="font-mono text-[11px] text-[#D8B4FE] hover:underline cursor-pointer"
              >
                {authMode === "signin" ? "Need account?" : "Have account?"}
              </button>
            </div>

            <p className="text-xs text-[#948EA3]">
              Sign in with your email registered in Firebase Auth and marked
              with <code className="text-[#D8B4FE]">usertype: &quot;admin&quot;</code>{" "}
              in Firestore.
            </p>

            <div>
              <label className="mb-1 block text-xs text-[#948EA3]">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="shivaansh@domain.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#948EA3]">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            {authError && <p className="text-xs text-red-400">{authError}</p>}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full rounded-full bg-[#9D7BFF] py-2.5 text-sm font-medium text-[#0B0910] hover:bg-[#D8B4FE] disabled:opacity-50 cursor-pointer"
            >
              {authSubmitting
                ? "Please wait..."
                : authMode === "signin"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>
        ) : !isAdmin ? (
          /* Step 2: Signed-in email lacks usertype: "admin" in Firestore */
          <div className="glass-plum mx-auto mt-12 max-w-xl space-y-4 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-[#F5F3FF]">
              <ShieldAlert className="h-5 w-5 text-[#D8B4FE]" />
              <span>Admin Role Required</span>
              <code className="rounded-full bg-[#9D7BFF]/15 px-2.5 py-0.5 font-mono text-xs text-[#D8B4FE]">
                usertype: &quot;admin&quot;
              </code>
            </div>

            <p className="text-sm text-[#948EA3]">
              Signed in as{" "}
              <span className="font-mono text-[#F5F3FF]">
                {roleStatus.email ?? user?.email}
              </span>
              , but this email does not have{" "}
              <code className="text-[#D8B4FE]">usertype: &quot;admin&quot;</code>{" "}
              in Firestore yet.
            </p>

            {roleStatus.error && (
              <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 font-mono text-xs text-red-300">
                {roleStatus.error}
              </p>
            )}

            <div className="rounded-2xl border border-[rgba(183,148,244,0.18)] bg-[#0B0910]/70 p-4 font-mono text-xs text-[#D8B4FE] space-y-1.5">
              <p className="text-[#948EA3]">In Firebase Console → Firestore Database:</p>
              <p>
                1. Create collection: <span className="text-[#F5F3FF]">users</span>
              </p>
              <p>
                2. Document ID:{" "}
                <span className="text-[#F5F3FF]">
                  {(roleStatus.email ?? user?.email ?? "your-email").toLowerCase()}
                </span>
              </p>
              <p>
                3. Fields:{" "}
                <span className="text-[#F5F3FF]">
                  email = &quot;{(roleStatus.email ?? user?.email ?? "").toLowerCase()}&quot;
                </span>
                ,{" "}
                <span className="text-[#F5F3FF]">usertype = &quot;admin&quot;</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => verifyRole(user)}
              className="inline-flex items-center gap-2 rounded-full bg-[#9D7BFF] px-5 py-2 text-sm font-medium text-[#0B0910] hover:bg-[#D8B4FE] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-check Admin Role
            </button>
          </div>
        ) : (
          /* Step 3: Full Admin Dashboard */
          <div className="mt-8 space-y-6">
            {/* Tabs + Seed Action */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(183,148,244,0.12)] pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("gigs")}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === "gigs"
                      ? "bg-[#F5F3FF] text-[#0B0910]"
                      : "glass-plum text-[#948EA3] hover:text-[#F5F3FF]"
                  }`}
                >
                  <Music2 className="h-3.5 w-3.5" />
                  Manage Gigs ({gigs.length}/{MAX_MANAGED_GIGS})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("inquiries");
                    setLoadingInquiries(true);
                    fetchInquiries().then((list) => {
                      setInquiries(list);
                      setLoadingInquiries(false);
                    });
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === "inquiries"
                      ? "bg-[#F5F3FF] text-[#0B0910]"
                      : "glass-plum text-[#948EA3] hover:text-[#F5F3FF]"
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Inquiries ({inquiries.length})
                </button>
              </div>

              {isFirebaseConfigured && !hasFirestoreDocs && (
                <button
                  type="button"
                  onClick={handleSeedStarterGigs}
                  disabled={seeding}
                  className="inline-flex items-center gap-2 rounded-full border border-[#9D7BFF]/50 bg-[#9D7BFF]/15 px-4 py-1.5 font-mono text-xs text-[#D8B4FE] hover:bg-[#9D7BFF]/25 disabled:opacity-50 cursor-pointer"
                >
                  <Database className="h-3.5 w-3.5" />
                  {seeding
                    ? "Seeding 5 Gigs..."
                    : "Seed 5 Starter Gigs to Firestore"}
                </button>
              )}
            </div>

            {activeTab === "gigs" ? (
              <div className="grid gap-8 lg:grid-cols-12">
                {/* Create / Edit Gig Form */}
                <form
                  onSubmit={handleSaveGig}
                  className="glass-plum space-y-4 rounded-3xl p-6 sm:p-7 lg:col-span-7"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-base font-semibold text-[#F5F3FF]">
                      {editingGigId ? (
                        <>
                          <Pencil className="h-4 w-4 text-[#9D7BFF]" />
                          <span>Edit Gig</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 text-[#9D7BFF]" />
                          <span>Add New Gig</span>
                        </>
                      )}
                    </div>

                    {editingGigId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex items-center gap-1 rounded-full border border-[rgba(183,148,244,0.2)] px-3 py-1 font-mono text-[11px] text-[#948EA3] hover:text-[#F5F3FF] cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  {atGigLimit && (
                    <p className="rounded-xl border border-[#9D7BFF]/30 bg-[#9D7BFF]/10 px-3.5 py-2.5 text-xs text-[#D8B4FE]">
                      5 / 5 gig slots are active. Click <strong>Edit</strong> on
                      any gig on the right to update its audio file, title, or
                      price, or delete one to add a new slot.
                    </p>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Gig Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Glass Cathedrals"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Category *
                      </label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as GigCategory)
                        }
                        className={inputClass}
                      >
                        {GIG_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Sub-genre / Role
                      </label>
                      <input
                        type="text"
                        value={subGenre}
                        onChange={(e) => setSubGenre(e.target.value)}
                        placeholder="Hybrid Orchestral Score"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Price / License Tag
                      </label>
                      <input
                        type="text"
                        value={priceTag}
                        onChange={(e) => setPriceTag(e.target.value)}
                        placeholder="$39 Lease / $250 Custom"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        BPM
                      </label>
                      <input
                        type="number"
                        value={bpm}
                        onChange={(e) => setBpm(e.target.value)}
                        placeholder="128"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Key
                      </label>
                      <input
                        type="text"
                        value={musicalKey}
                        onChange={(e) => setMusicalKey(e.target.value)}
                        placeholder="F#m"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Duration (sec)
                      </label>
                      <input
                        type="number"
                        value={durationSec}
                        onChange={(e) => setDurationSec(e.target.value)}
                        placeholder="150"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#948EA3]">
                      Description *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Instrumentation, mood, or deliverables..."
                      className={inputClass}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Client or Project
                      </label>
                      <input
                        type="text"
                        value={clientOrProject}
                        onChange={(e) => setClientOrProject(e.target.value)}
                        placeholder="Short Film / Beat Store"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-[#948EA3]">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        placeholder="SFXs, Analog, Stems"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Audio Upload / URL (Spark Plan compatible — no Firebase Storage needed) */}
                  <div className="rounded-2xl border border-dashed border-[rgba(183,148,244,0.3)] bg-[#0B0910]/60 p-4">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#F5F3FF]">
                      <Upload className="h-4 w-4 text-[#9D7BFF]" />
                      <span>
                        {audioFile
                          ? `Selected: ${audioFile.name}`
                          : editingGigId
                          ? "Upload New Audio File (.mp3 / .wav) to Replace Current"
                          : "Upload Audio File (.mp3 / .wav) — Saved Locally (Spark Plan)"}
                      </span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) =>
                          setAudioFile(e.target.files?.[0] ?? null)
                        }
                        className="hidden"
                      />
                    </label>
                    <p className="mt-2 text-[11px] text-[#948EA3]">
                      Or paste any direct MP3/WAV URL (no Firebase Blaze Storage needed; leave blank for Analog Preview):
                    </p>
                    <input
                      type="text"
                      value={audioUrl}
                      onChange={(e) => setAudioUrl(e.target.value)}
                      placeholder="https://... or /audio/track.mp3"
                      className="mt-1.5 w-full rounded-lg border border-[rgba(183,148,244,0.18)] bg-[#161221] px-3 py-1.5 text-xs text-[#F5F3FF] outline-none focus:border-[#9D7BFF]"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-[#948EA3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#9D7BFF]"
                    />
                    Pin as Featured Release on Hero Cassette Deck
                  </label>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={saving || atGigLimit}
                      className="rounded-full bg-[#9D7BFF] px-5 py-2.5 text-sm font-medium text-[#0B0910] transition-colors hover:bg-[#D8B4FE] disabled:opacity-50 cursor-pointer"
                    >
                      {saving
                        ? "Saving..."
                        : editingGigId
                        ? "Save Gig Changes"
                        : "Publish Gig"}
                    </button>

                    {statusMsg && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#D8B4FE]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {statusMsg}
                      </span>
                    )}
                    {errorMsg && (
                      <span className="text-xs text-red-400">{errorMsg}</span>
                    )}
                  </div>
                </form>

                {/* Existing Gigs List (up to 5) */}
                <div className="space-y-3 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-[#948EA3] uppercase">
                      Active Gigs ({gigs.length}/{MAX_MANAGED_GIGS})
                    </h2>
                    {!hasFirestoreDocs && isFirebaseConfigured && (
                      <span className="font-mono text-[10px] text-[#D8B4FE]">
                        PREVIEWING DEMO DEFAULTS
                      </span>
                    )}
                  </div>

                  {loadingGigs ? (
                    <p className="font-mono text-xs text-[#948EA3]">
                      Loading gigs...
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {gigs.map((gig, index) => {
                        const isEditing = editingGigId === gig.id;
                        return (
                          <div
                            key={gig.id}
                            className={`glass-plum rounded-2xl p-4 transition-all ${
                              isEditing ? "border-[#9D7BFF]" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] text-[#9D7BFF]">
                                    0{index + 1}
                                  </span>
                                  <p className="truncate text-sm font-medium text-[#F5F3FF]">
                                    {gig.title}
                                  </p>
                                  {gig.featured && (
                                    <span className="rounded-full bg-[#9D7BFF]/20 px-2 py-0.5 font-mono text-[10px] text-[#D8B4FE]">
                                      FEATURED
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 truncate font-mono text-[11px] text-[#948EA3]">
                                  {gig.category} · {gig.priceTag ?? "No price"}
                                </p>
                                <p className="mt-0.5 truncate font-mono text-[10px] text-[#948EA3]/80">
                                  {gig.audioUrl
                                    ? "Audio: Uploaded / URL"
                                    : "Audio: Analog Synth Preview"}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                {gig.audioUrl && (
                                  <button
                                    type="button"
                                    onClick={() => togglePreviewAudio(gig)}
                                    aria-label={`Preview ${gig.title}`}
                                    className="rounded-lg p-1.5 text-[#D8B4FE] hover:bg-white/[0.06] cursor-pointer"
                                  >
                                    {previewId === gig.id ? (
                                      <Pause className="h-3.5 w-3.5" />
                                    ) : (
                                      <Play className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => startEditGig(gig)}
                                  aria-label={`Edit ${gig.title}`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[rgba(183,148,244,0.2)] px-2.5 py-1 font-mono text-[11px] text-[#F5F3FF] hover:border-[#9D7BFF] hover:text-[#D8B4FE] cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteGig(gig.id)}
                                  aria-label={`Delete ${gig.title}`}
                                  className="rounded-lg p-1.5 text-[#948EA3] transition-colors hover:bg-white/[0.06] hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Inquiries Tab */
              <div className="space-y-3">
                {loadingInquiries ? (
                  <p className="font-mono text-xs text-[#948EA3]">
                    Loading booking inquiries...
                  </p>
                ) : inquiries.length === 0 ? (
                  <div className="glass-plum rounded-2xl p-6 text-sm text-[#948EA3]">
                    No inquiries submitted yet.
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="glass-plum flex flex-wrap items-start justify-between gap-4 rounded-2xl p-5"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#F5F3FF]">
                            {inq.name}
                          </span>
                          <span className="font-mono text-xs text-[#D8B4FE]">
                            {inq.email}
                          </span>
                          <span className="rounded-full bg-[#9D7BFF]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#D8B4FE]">
                            {inq.serviceType}
                          </span>
                        </div>
                        <p className="text-sm text-[#948EA3]">{inq.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label="Delete inquiry"
                        className="rounded-lg p-1.5 text-[#948EA3] hover:bg-white/[0.06] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}


"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =   process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const CURRENT_CARD_IDS_KEY = "audio_flash_current_card_ids";
const TOKEN_KEY = "audio_flash_token";

async function safeFetch(
  url: string,
  options?: RequestInit
): Promise<Response> {
  try {
    return await fetch(url, options);
  } catch {
    throw new Error(
      "Cannot connect to Audio Flash. Please make sure the backend is running at http://127.0.0.1:8000 and try again."
    );
  }
}

function getFriendlyError(
  status: number,
  detail: unknown,
  fallback: string
): string {
  if (status === 413) {
    return "This audio file is too large. Please choose a smaller file (maximum 25 MB).";
  }

  if (status === 415) {
    return "This audio format is not supported. Please use OGG, MP3, WAV, or M4A.";
  }

  if (status === 422) {
    return typeof detail === "string" && detail.trim()
      ? detail
      : "Some information is missing or invalid. Please check your input and try again.";
  }

  if (status === 502 || status === 503 || status === 504) {
    return "The transcription or AI service is temporarily unavailable. Please wait a moment and try again.";
  }

  if (status >= 500) {
    return "Audio Flash encountered a server error. Please check that the backend is running and try again.";
  }

  if (status === 401 || status === 403) {
    return "Your session has expired. Please log in again.";
  }

  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  return fallback;
}

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  category: string;
};

type MessageType = "success" | "error" | "info";

function AppIcon({
  name,
  size = 24,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "audio":
      return (
        <svg {...common}>
          <rect x="3" y="9" width="3" height="6" rx="1" />
          <rect x="9" y="5" width="3" height="14" rx="1" />
          <rect x="15" y="8" width="3" height="8" rx="1" />
          <path d="M21 10v4" />
        </svg>
      );

    case "upload":
      return (
        <svg {...common}>
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M4 16v4h16v-4" />
        </svg>
      );

    case "file":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8M8 17h8" />
        </svg>
      );

    case "sparkles":
      return (
        <svg {...common}>
          <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
          <path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" />
          <path d="m5 2 .8 2.2L8 5l2.2.8L5 8l-.8-2.2L2 5l2.2-.8L5 2Z" />
        </svg>
      );

    case "book":
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21Z" />
          <path d="M4 5.5v15M8 7h8M8 11h7" />
        </svg>
      );

    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      );

    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "alert":
      return (
        <svg {...common}>
          <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4M12 17h.01" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );

    case "document":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h8" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

export default function UploadLecturesPage() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [lectureText, setLectureText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<MessageType>("info");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      const savedToken = localStorage.getItem(TOKEN_KEY);

      if (!savedToken) {
        router.replace("/login");
        return;
      }

      setToken(savedToken);
      setReady(true);

      void restoreLatestCards(savedToken);
    }, 0);

    async function restoreLatestCards(savedToken: string) {
      try {
        const savedIds = localStorage.getItem(CURRENT_CARD_IDS_KEY);

        if (!savedIds) {
          if (!cancelled) setCards([]);
          return;
        }

        const parsedIds: unknown = JSON.parse(savedIds);

        if (
          !Array.isArray(parsedIds) ||
          !parsedIds.every(
            (id): id is number =>
              typeof id === "number" && Number.isFinite(id)
          )
        ) {
          if (!cancelled) setCards([]);
          return;
        }

        if (parsedIds.length === 0) {
          if (!cancelled) setCards([]);
          return;
        }

        const response = await safeFetch(`${API_URL}/api/flashcards/`, {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (!response.ok) {
          if (!cancelled) setCards([]);
          return;
        }

        const data = await response.json();

        const savedCards: Flashcard[] = Array.isArray(data)
          ? data
          : Array.isArray(data.flashcards)
            ? data.flashcards
            : [];

        const latestIds = new Set<number>(parsedIds);

        if (!cancelled) {
          setCards(savedCards.filter((card) => latestIds.has(card.id)));
        }
      } catch {
        if (!cancelled) setCards([]);
      }
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [router]);

  function handleAudioSelection(file: File | undefined) {
    if (!file) return;

    const allowedExtensions = [".ogg", ".mp3", ".wav", ".m4a"];
    const fileName = file.name.toLowerCase();

    if (
      !allowedExtensions.some((extension) =>
        fileName.endsWith(extension)
      )
    ) {
      setMessage("Please select an OGG, MP3, WAV, or M4A audio file.");
      setMessageType("error");
      return;
    }

    if (file.size === 0) {
      setMessage("This audio file is empty. Please select another file.");
      setMessageType("error");
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setMessage(
        "This audio file is too large. Please choose a smaller file (maximum 25 MB)."
      );
      setMessageType("error");
      return;
    }

    setAudioFile(file);
    setMessage("");
  }

  async function generateCards(transcript: string) {
    const previousResponse = await safeFetch(
      `${API_URL}/api/flashcards/`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (
      previousResponse.status === 401 ||
      previousResponse.status === 403
    ) {
      localStorage.removeItem(TOKEN_KEY);
      router.replace("/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!previousResponse.ok) {
      const previousError = await previousResponse
        .json()
        .catch(() => null);

      throw new Error(
        getFriendlyError(
          previousResponse.status,
          previousError?.detail,
          "Could not check your existing flashcards."
        )
      );
    }

    const previousData = await previousResponse.json();

    const previousCards: Flashcard[] = Array.isArray(previousData)
      ? previousData
      : Array.isArray(previousData.flashcards)
        ? previousData.flashcards
        : [];

    const previousIds = new Set<number>(
      previousCards.map((card) => card.id)
    );

    const response = await safeFetch(
      `${API_URL}/api/flashcards/generate`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ transcript }),
      }
    );

    const result = await response.json().catch(() => null);

    if (
      response.status === 401 ||
      response.status === 403
    ) {
      localStorage.removeItem(TOKEN_KEY);
      router.replace("/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
      throw new Error(
        getFriendlyError(
          response.status,
          result?.detail,
          "Flashcard generation failed. Please try again."
        )
      );
    }

    const cardsResponse = await safeFetch(
      `${API_URL}/api/flashcards/`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (
      cardsResponse.status === 401 ||
      cardsResponse.status === 403
    ) {
      localStorage.removeItem(TOKEN_KEY);
      router.replace("/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!cardsResponse.ok) {
      const cardsError = await cardsResponse
        .json()
        .catch(() => null);

      throw new Error(
        getFriendlyError(
          cardsResponse.status,
          cardsError?.detail,
          "Flashcards were generated, but could not be loaded."
        )
      );
    }

    const cardsData = await cardsResponse.json();

    const savedCards: Flashcard[] = Array.isArray(cardsData)
      ? cardsData
      : Array.isArray(cardsData.flashcards)
        ? cardsData.flashcards
        : [];

    const newCards = savedCards.filter(
      (card) => !previousIds.has(card.id)
    );

    if (newCards.length === 0) {
      throw new Error(
        "Generation finished, but no new flashcard IDs were detected. Your previous set was kept. Please check how the backend saves generated cards."
      );
    }

    localStorage.setItem(
      CURRENT_CARD_IDS_KEY,
      JSON.stringify(newCards.map((card) => card.id))
    );

    setCards(newCards);

    setMessage(
      `Success! ${newCards.length} new flashcards generated. Opening Study Mode...`
    );
    setMessageType("success");

    router.push("/study-cards");
  }

  async function handleGenerateFromText() {
    if (!lectureText.trim()) {
      setMessage("Please enter your lecture transcript first.");
      setMessageType("error");
      return;
    }

    if (!token) {
      setMessage("Please log in again to continue.");
      setMessageType("error");
      router.replace("/login");
      return;
    }

    setLoading(true);
    setMessage("Generating flashcards from your transcript...");
    setMessageType("info");

    try {
      await generateCards(lectureText.trim());
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleUploadAudio() {
    if (!audioFile) {
      setMessage("Please choose an audio file first.");
      setMessageType("error");
      return;
    }

    if (!token) {
      setMessage("Please log in again to continue.");
      setMessageType("error");
      router.replace("/login");
      return;
    }

    setLoading(true);
    setMessage("Uploading and transcribing your lecture...");
    setMessageType("info");

    try {
      const formData = new FormData();
      formData.append("file", audioFile);

      const response = await safeFetch(
        `${API_URL}/api/audio/transcribe`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json().catch(() => null);

      if (
        response.status === 401 ||
        response.status === 403
      ) {
        localStorage.removeItem(TOKEN_KEY);
        router.replace("/login");
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(
          getFriendlyError(
            response.status,
            data?.detail,
            "Audio transcription failed. Please try again."
          )
        );
      }

      const transcript = data?.text;

      if (
        typeof transcript !== "string" ||
        !transcript.trim()
      ) {
        throw new Error(
          "No transcript was returned for this audio file. Please try another recording."
        );
      }

      setLectureText(transcript);
      setMessage("Transcription complete! Generating flashcards...");
      setMessageType("info");

      await generateCards(transcript.trim());
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-violet-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
          <p className="mt-4 font-medium text-violet-700">
            Checking your login...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 text-slate-800">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-md">
              <Image
                src="/logo.svg"
                alt="Audio Flash Logo"
                width={44}
                height={44}
                priority
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">
                Audio <span className="text-violet-700">Flash</span>
              </p>
              <p className="text-xs text-slate-500">
                Learn smarter, remember longer
              </p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 text-sm font-semibold">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            >
              <AppIcon name="dashboard" size={17} />
              Dashboard
            </Link>

            <Link
              href="/my-flashcards"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            >
              <AppIcon name="book" size={17} />
              My Flashcards
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            >
              <AppIcon name="user" size={17} />
              Profile
            </Link>
          </nav>
        </header>

        <section className="relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-fuchsia-600 p-7 text-white shadow-xl sm:p-10">
          <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-fuchsia-300/20 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium">
                <AppIcon name="sparkles" size={16} />
                Your personal study assistant
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Upload Your Lecture
              </h1>

              <p className="mt-4 max-w-2xl leading-7 text-violet-100">
                Transform lecture recordings and transcripts into
                interactive AI-powered study flashcards. Learn faster with
                Audio Flash.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-white/90">
                <span className="flex items-center gap-2">
                  <AppIcon name="check" size={17} />
                  Audio transcription
                </span>
                <span className="flex items-center gap-2">
                  <AppIcon name="check" size={17} />
                  AI-generated cards
                </span>
                <span className="flex items-center gap-2">
                  <AppIcon name="check" size={17} />
                  Active recall
                </span>
              </div>
            </div>

            <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-white/10 sm:flex">
              <AppIcon name="audio" size={55} />
            </div>
          </div>
        </section>

        <section className="mt-7 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="font-extrabold text-slate-900">
              From lecture to learning
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Three simple steps to create your study cards.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                number: "01",
                title: "Upload",
                description: "Choose audio or paste a transcript.",
                icon: "↑",
              },
              {
                number: "02",
                title: "Transcribe",
                description: "Convert your lecture audio into text.",
                icon: "♫",
              },
              {
                number: "03",
                title: "Generate",
                description: "Create AI-powered study flashcards.",
                icon: "✦",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="flex items-start gap-3 rounded-xl bg-violet-50/70 p-4 transition hover:bg-violet-100/70"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg font-black text-violet-700 shadow-sm">
                  {step.icon}
                </div>

                <div>
                  <p className="text-[10px] font-extrabold tracking-widest text-violet-500">
                    STEP {step.number}
                  </p>
                  <h3 className="mt-1 text-sm font-extrabold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:shadow-lg sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <AppIcon name="upload" size={25} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Upload lecture audio
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Choose a recording and let Audio Flash transcribe it before
                  generating your study cards.
                </p>
              </div>
            </div>

            <div
              onDragOver={(event) => {
                event.preventDefault();
                if (!loading) setIsDragging(true);
              }}
              onDragLeave={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null
                  )
                ) {
                  setIsDragging(false);
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);

                if (loading) return;

                handleAudioSelection(event.dataTransfer.files?.[0]);
              }}
              className={`mt-6 rounded-2xl border-2 border-dashed p-6 text-center transition sm:p-8 ${
                isDragging
                  ? "scale-[1.01] border-violet-600 bg-violet-100"
                  : "border-violet-200 bg-violet-50/70 hover:border-violet-400"
              }`}
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
                <AppIcon name="file" size={31} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                {isDragging
                  ? "Drop your lecture audio here"
                  : "Select or drag your lecture recording"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Supported formats: OGG, MP3, WAV, M4A
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Maximum file size: 25 MB
              </p>

              <input
                type="file"
                accept=".ogg,.mp3,.wav,.m4a,audio/ogg,audio/mpeg,audio/wav,audio/mp4"
                disabled={loading}
                onChange={(event) => {
                  handleAudioSelection(event.target.files?.[0]);
                  event.target.value = "";
                }}
                className="mt-5 block w-full cursor-pointer rounded-xl border border-violet-200 bg-white p-3 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:font-semibold file:text-violet-700 hover:file:bg-violet-200"
              />

              {audioFile && (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-violet-100 bg-white p-3 text-left shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                    <AppIcon name="file" size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-semibold text-slate-800">
                      {audioFile.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setAudioFile(null);
                      setMessage("");
                    }}
                    className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleUploadAudio}
                disabled={loading || !audioFile}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5 font-bold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Processing lecture...
                  </>
                ) : (
                  <>
                    <AppIcon name="upload" size={19} />
                    Upload &amp; Generate Flashcards
                  </>
                )}
              </button>
            </div>
          </section>

          <section className="rounded-3xl border border-fuchsia-100 bg-white p-6 shadow-sm transition hover:shadow-lg sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-fuchsia-100 text-fuchsia-700">
                <AppIcon name="document" size={25} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Paste lecture transcript
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Already have notes or a transcript? Paste your text to
                  generate flashcards directly.
                </p>
              </div>
            </div>

            <label
              htmlFor="lecture-transcript"
              className="mt-6 block text-sm font-bold text-slate-700"
            >
              Lecture transcript
            </label>

            <textarea
              id="lecture-transcript"
              value={lectureText}
              onChange={(event) => setLectureText(event.target.value)}
              disabled={loading}
              rows={9}
              placeholder="Paste your lecture transcript here..."
              className="mt-3 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 disabled:opacity-60"
            />

            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span>Include key concepts and definitions</span>
              <span>{lectureText.length} characters</span>
            </div>

            <button
              type="button"
              onClick={handleGenerateFromText}
              disabled={loading || !lectureText.trim()}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <AppIcon name="sparkles" size={19} />
              {loading
                ? "Generating Flashcards..."
                : "Generate from Transcript"}
            </button>
          </section>
        </div>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm leading-6 ${
              messageType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : messageType === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-violet-100 bg-white text-violet-800"
            }`}
          >
            <span className="mt-0.5 shrink-0">
              <AppIcon
                name={messageType === "error" ? "alert" : "check"}
                size={20}
              />
            </span>
            <p>{message}</p>
          </div>
        )}

        {cards.length > 0 && (
          <section className="mt-8 rounded-3xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-700">
                  <AppIcon name="check" size={18} />
                  Latest study set
                </div>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  Your Flashcards
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {cards.length} flashcard(s) from your latest lecture.
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                <AppIcon name="book" size={28} />
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {cards.slice(0, 4).map((card) => (
                <article
                  key={card.id}
                  className="rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-50/70 p-5"
                >
                  <span className="inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                    {card.category || "General"}
                  </span>

                  <h3 className="mt-4 font-bold leading-6 text-slate-900">
                    {card.question}
                  </h3>

                  <div className="my-4 border-t border-violet-100" />

                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {card.answer}
                  </p>
                </article>
              ))}
            </div>

            {cards.length > 4 && (
              <p className="mt-4 text-sm text-slate-500">
                Showing 4 of {cards.length} latest flashcards.
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => router.push("/study-cards")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 font-bold text-white shadow-md hover:opacity-90"
              >
                <AppIcon name="book" size={19} />
                Start Study Mode
                <AppIcon name="arrow" size={18} />
              </button>

              <Link
                href="/my-flashcards"
                className="inline-flex items-center gap-2 rounded-xl border border-violet-200 px-5 py-3 font-semibold text-violet-700 transition hover:bg-violet-50"
              >
                View All Flashcards
                <AppIcon name="arrow" size={18} />
              </Link>
            </div>
          </section>
        )}

        <footer className="mt-10 border-t border-violet-100 py-8 text-center text-sm text-slate-500">
          <p>
            <span className="font-bold text-violet-700">Audio Flash</span>
            {" "}— your lecture, transformed into smarter study sessions.
          </p>
        </footer>
      </div>
    </main>
  );
}

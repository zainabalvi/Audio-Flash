"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const API_URL =   process.env.NEXT_PUBLIC_API_URL ||"http://127.0.0.1:8000";
const CURRENT_CARD_IDS_KEY = "audio_flash_current_card_ids";
const TOKEN_KEY = "audio_flash_token";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  category?: string | null;
};

const navigation = [
  { href: "/dashboard", icon: "⌂", label: "Dashboard" },
  { href: "/upload-lectures", icon: "🎧", label: "Upload Lectures" },
  { href: "/meeting-recorder", icon: "🎙️", label: "Meeting Recorder" },
  { href: "/my-flashcards", icon: "▤", label: "My Flashcards" },
  { href: "/study-cards", icon: "🧠", label: "Study Mode" },
  { href: "/exam-planner", icon: "📅", label: "Exam Planner" },
  { href: "/lecture-history", icon: "📚", label: "Lecture History" },
  { href: "/profile", icon: "👤", label: "My Profile" },
];

export default function DashboardPage() {
  const router = useRouter();

  const [username, setUsername] = useState("Student");
  const [role, setRole] = useState("student");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [message, setMessage] = useState("Checking your account...");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function verifyLogin() {
      const savedToken = localStorage.getItem(TOKEN_KEY);

      if (!savedToken) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem(TOKEN_KEY);
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Could not verify your account.");
        }

        const user = await response.json();

        if (cancelled) return;

        setUsername(user.username || user.email || "Student");
        setRole(
          typeof user.role === "string"
            ? user.role.toLowerCase()
            : "student"
        );

        const cardsResponse = await fetch(`${API_URL}/api/flashcards/`, {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (
          cardsResponse.status === 401 ||
          cardsResponse.status === 403
        ) {
          localStorage.removeItem(TOKEN_KEY);
          router.replace("/login");
          return;
        }

        if (!cardsResponse.ok) {
          throw new Error("Could not load your flashcards.");
        }

        const data: unknown = await cardsResponse.json();

        if (cancelled) return;

        // Support both an array and { flashcards: [...] }.
        let allCards: Flashcard[] = [];

        if (Array.isArray(data)) {
          allCards = data as Flashcard[];
        } else if (
          data !== null &&
          typeof data === "object" &&
          "flashcards" in data &&
          Array.isArray(data.flashcards)
        ) {
          allCards = data.flashcards as Flashcard[];
        }

        // Display the most recently generated study set.
        let currentIds: number[] = [];

        try {
          const savedIds = localStorage.getItem(CURRENT_CARD_IDS_KEY);
          const parsed: unknown = savedIds ? JSON.parse(savedIds) : [];

          if (Array.isArray(parsed)) {
            currentIds = parsed.filter(
              (id): id is number =>
                typeof id === "number" && Number.isFinite(id)
            );
          }
        } catch {
          currentIds = [];
        }

        const validCards = allCards.filter(
          (card) =>
            card &&
            typeof card.id === "number" &&
            typeof card.question === "string" &&
            typeof card.answer === "string"
        );

        setCards(
          currentIds.length > 0
            ? validCards.filter((card) => currentIds.includes(card.id))
            : []
        );

        setMessage("Your learning space is ready. Happy studying!");
      } catch {
        if (!cancelled) {
          setMessage(
            "Could not connect to the backend. Check that FastAPI is running."
          );
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    verifyLogin();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    router.replace("/login");
  }

  const conceptCount = cards.filter(
    (card) => card.category?.toLowerCase() === "concept"
  ).length;

  const definitionCount = cards.filter(
    (card) => card.category?.toLowerCase() === "definition"
  ).length;

  const formulaCount = cards.filter(
    (card) => card.category?.toLowerCase() === "formula"
  ).length;

  const stats = [
    {
      title: "Flashcards",
      count: cards.length,
      icon: "▤",
      color: "from-violet-500 to-purple-700",
      pale: "bg-violet-50 text-violet-700",
      shadow: "hover:shadow-violet-200/60",
      description: "Your study collection",
    },
    {
      title: "Concepts",
      count: conceptCount,
      icon: "✦",
      color: "from-sky-400 to-blue-600",
      pale: "bg-sky-50 text-sky-700",
      shadow: "hover:shadow-sky-200/60",
      description: "Ideas to understand",
    },
    {
      title: "Definitions",
      count: definitionCount,
      icon: "✓",
      color: "from-emerald-400 to-teal-600",
      pale: "bg-emerald-50 text-emerald-700",
      shadow: "hover:shadow-emerald-200/60",
      description: "Key terms to remember",
    },
    {
      title: "Formulas",
      count: formulaCount,
      icon: "ƒx",
      color: "from-amber-400 to-orange-500",
      pale: "bg-amber-50 text-amber-700",
      shadow: "hover:shadow-amber-200/60",
      description: "Important equations",
    },
  ];

  const actions = [
    {
      href: "/upload-lectures",
      icon: "🎧",
      number: "01",
      title: "Upload a lecture",
      description: "Start with an audio recording or lecture transcript.",
      link: "Create flashcards",
      iconBg: "bg-violet-100",
      border: "hover:border-violet-300",
      glow: "hover:shadow-violet-100",
      text: "text-violet-700",
    },
    {
      href: "/my-flashcards",
      icon: "📚",
      number: "02",
      title: "My flashcards",
      description: "Explore your questions, answers, and saved study cards.",
      link: "View collection",
      iconBg: "bg-blue-100",
      border: "hover:border-blue-300",
      glow: "hover:shadow-blue-100",
      text: "text-blue-700",
    },
    {
      href: "/study-cards",
      icon: "🧠",
      number: "03",
      title: "Study mode",
      description: "Practise active recall and strengthen your memory.",
      link: "Start revising",
      iconBg: "bg-emerald-100",
      border: "hover:border-emerald-300",
      glow: "hover:shadow-emerald-100",
      text: "text-emerald-700",
    },
  ];

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7ff] p-6">
        <div className="w-full max-w-sm rounded-[32px] border border-violet-100 bg-white p-10 text-center shadow-2xl shadow-violet-200/50">
          <div className="mx-auto flex h-20 w-20 animate-pulse items-center justify-center rounded-[26px] bg-gradient-to-br from-violet-600 to-indigo-600 text-4xl text-white shadow-xl shadow-violet-200">
            ♬
          </div>
          <h2 className="mt-6 text-2xl font-black tracking-tight text-slate-900">
            Audio<span className="text-violet-600">Flash</span>
          </h2>
          <p className="mt-3 text-sm text-slate-500">{message}</p>
          <div className="mx-auto mt-6 h-1.5 w-32 overflow-hidden rounded-full bg-violet-100">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-violet-600" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8f7ff] text-slate-800 selection:bg-violet-200">
      {/* Decorative background */}
      <div className="pointer-events-none fixed -left-32 top-24 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="pointer-events-none fixed right-0 top-0 h-96 w-96 rounded-full bg-indigo-200/25 blur-3xl" />

      {/* Sidebar */}
      <aside className="relative z-20 border-b border-violet-100/80 bg-white/85 px-5 py-5 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[270px] lg:flex-col lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
        <Link href="/dashboard" className="group flex items-center gap-3">
          <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-[19px] bg-white shadow-lg shadow-violet-300/60 transition duration-300 group-hover:scale-105">
  <Image
    src="/logo.svg"
    alt="Audio Flash Logo"
    width={60}
    height={60}
    priority
    className="h-full w-full object-contain"
  />
</div>
          
          <div>
            <h2 className="text-[21px] font-black tracking-tight text-slate-900">
              Audio<span className="text-violet-600">Flash</span>
            </h2>
            <p className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-400">
              YOUR AI STUDY PARTNER
            </p>
          </div>
        </Link>

        <div className="relative mt-8 overflow-hidden rounded-[22px] bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 p-4">
          <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full border-[12px] border-violet-100/80" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-white/80 px-2.5 py-1 text-[10px] font-extrabold tracking-widest text-violet-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              STUDENT SPACE
            </span>
            <p className="mt-3 text-sm font-bold leading-6 text-slate-700">
              Small study sessions.
              <br />
              <span className="text-violet-700">Big achievements.</span>
            </p>
          </div>
        </div>

        <p className="mb-3 mt-8 px-3 text-[10px] font-extrabold uppercase tracking-[0.22em] text-slate-400">
          WORKSPACE
        </p>

        <nav className="flex flex-wrap gap-2 lg:flex-col">
          {navigation.map((item) => {
            const active = item.href === "/dashboard";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-[15px] px-3.5 py-3 text-sm font-bold transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200"
                    : "text-slate-500 hover:translate-x-1 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                {active && (
                  <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-white/80" />
                )}
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl transition ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-slate-50 text-slate-500 group-hover:bg-white group-hover:text-violet-700"
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {active && (
                  <span className="ml-auto text-xs text-violet-200">●</span>
                )}
                {!active && (
                  <span className="ml-auto translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">
                    →
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar call-to-action */}
        <div className="relative mt-8 hidden overflow-hidden rounded-[24px] bg-gradient-to-br from-[#5b21b6] via-[#6d28d9] to-[#4338ca] p-5 text-white shadow-xl shadow-violet-200/70 lg:block">
          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border-[18px] border-white/10" />
          <div className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-purple-400/20 blur-xl" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-2xl">
              ✨
            </div>
            <h3 className="mt-4 text-base font-extrabold">Make learning easier</h3>
            <p className="mt-2 text-xs leading-6 text-violet-100">
              Convert your next lecture into smart revision cards.
            </p>
            <button
              onClick={() => router.push("/upload-lectures")}
              className="mt-4 w-full rounded-xl bg-white px-3 py-3 text-xs font-extrabold text-violet-800 shadow-md transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              Upload a lecture <span className="ml-1">↗</span>
            </button>
          </div>
        </div>

        {/* Student account */}
        <div className="mt-4 flex items-center gap-3 rounded-[18px] border border-slate-100 bg-white p-3 shadow-sm lg:mt-auto">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-lg font-black text-white shadow-md shadow-violet-200">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-slate-800">
              {username}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
  {role === "admin" ? "Admin account" : "Student account"}
</p>
          </div>
          <button
            onClick={logout}
            title="Log out"
            aria-label="Log out"
            className="rounded-xl p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            ↪
          </button>
        </div>
      </aside>

      {/* Main dashboard */}
      <section className="relative z-10 min-w-0 px-4 py-6 sm:px-7 sm:py-8 lg:ml-[270px] lg:px-10 lg:py-9 xl:px-12">
        {/* Top bar */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.19em] text-violet-600">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
              YOUR LEARNING JOURNEY
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-[38px]">
              Dashboard<span className="text-violet-600">.</span>
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
              Your ideas, your progress, your next big achievement.
            </p>
          </div>

          <button
            onClick={() => router.push("/profile")}
            className="group flex items-center gap-3 rounded-[19px] border border-violet-100/80 bg-white/90 p-2.5 pr-4 shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-100"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-gradient-to-br from-violet-500 to-indigo-600 text-lg font-black text-white shadow-md shadow-violet-200">
              {username.charAt(0).toUpperCase()}
            </span>
            <span className="text-left">
              <span className="block text-sm font-extrabold text-slate-800">
                {username}
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-violet-600">
                My profile ↗
              </span>
            </span>
          </button>
        </header>

        {/* Hero banner */}
        <section className="relative isolate overflow-hidden rounded-[30px] bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#4338ca] p-6 text-white shadow-2xl shadow-violet-300/40 sm:p-9 lg:p-11">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(196,181,253,0.28),transparent_45%)]" />
          <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/[0.07]" />
          <div className="pointer-events-none absolute bottom-[-110px] right-[20%] -z-10 h-64 w-64 rounded-full bg-fuchsia-400/15 blur-3xl" />
          <div className="pointer-events-none absolute right-[38%] top-8 -z-10 h-2 w-2 rounded-full bg-fuchsia-200" />
          <div className="pointer-events-none absolute right-[32%] top-16 -z-10 h-3 w-3 rounded-full bg-white/40" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-extrabold tracking-[0.16em] text-violet-100 shadow-sm backdrop-blur-md sm:text-xs">
              <span className="text-sm">✦</span>
              YOUR PERSONAL AI STUDY SPACE
            </span>

            <h2 className="mt-6 text-3xl font-black leading-[1.13] tracking-tight sm:text-5xl lg:text-[54px]">
              Make every
              <br />
              lecture <span className="text-violet-200">count.</span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-indigo-100 sm:text-base">
              Welcome back,{" "}
              <span className="font-extrabold text-white">{username}</span>!
              Turn your lecture audio into smart flashcards and make revision
              feel effortless.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => router.push("/upload-lectures")}
                className="group rounded-[14px] bg-white px-5 py-3.5 text-sm font-extrabold text-violet-800 shadow-xl shadow-indigo-950/20 transition duration-200 hover:-translate-y-1 hover:bg-violet-50"
              >
                <span className="mr-2">🎧</span>
                Create flashcards
                <span className="ml-3 transition group-hover:translate-x-1">
                  →
                </span>
              </button>
              <button
                onClick={() => router.push("/study-cards")}
                className="rounded-[14px] border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/20"
              >
                <span className="mr-2">✧</span>
                Start studying
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-violet-100">
              <span className="flex items-center gap-2">
                <span className="text-emerald-300">✓</span>
                AI-powered learning
              </span>
              <span className="flex items-center gap-2">
                <span className="text-emerald-300">✓</span>
                Your own study space
              </span>
            </div>
          </div>

          {/* Decorative flashcard illustration */}
          <div className="pointer-events-none relative mt-9 hidden h-56 w-full max-w-[270px] lg:absolute lg:bottom-7 lg:right-8 lg:mt-0 lg:block xl:bottom-10 xl:right-12">
            <div className="absolute right-3 top-5 h-40 w-52 rotate-[12deg] rounded-[23px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md" />
            <div className="absolute right-8 top-1 h-44 w-52 rotate-[5deg] rounded-[23px] border border-white/30 bg-white/15 shadow-2xl backdrop-blur-md" />
            <div className="absolute right-5 top-0 w-52 rounded-[23px] border border-white/50 bg-white p-5 text-slate-800 shadow-2xl shadow-indigo-950/20">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-violet-700">
                  Study card
                </span>
                <span className="text-sm text-violet-500">✦</span>
              </div>
              <p className="mt-4 text-xs font-bold leading-5 text-slate-700">
                Ready to learn something new?
              </p>
              <div className="mt-3 space-y-2">
                <div className="h-2 w-full rounded-full bg-slate-100" />
                <div className="h-2 w-4/5 rounded-full bg-slate-100" />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-violet-50 px-3 py-2">
                <span className="text-[10px] font-bold text-violet-700">
                  Keep going!
                </span>
                <span className="text-xs text-violet-600">✧</span>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-2xl shadow-xl backdrop-blur-md">
              ♬
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mt-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-violet-600">
                AT A GLANCE
              </p>
              <h2 className="mt-1.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                Your study overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Every card is another step towards your goals.
              </p>
            </div>
            <Link
              href="/my-flashcards"
              className="rounded-xl px-3 py-2 text-sm font-extrabold text-violet-700 transition hover:bg-violet-100/70"
            >
              View all cards <span className="ml-1">↗</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className={`group relative overflow-hidden rounded-[23px] border border-white bg-white/90 p-5 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${stat.shadow}`}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.color}`}
                />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-500">
                      {stat.title}
                    </p>
                    <p className="mt-3 text-4xl font-black tracking-tight text-slate-900">
                      {stat.count}
                    </p>
                  </div>
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[17px] text-xl font-black transition duration-300 group-hover:rotate-6 group-hover:scale-110 ${stat.pale}`}
                  >
                    {stat.icon}
                  </div>
                </div>
                <p className="mt-3 text-xs font-medium text-slate-400">
                  {stat.description}
                </p>
                <div className="mt-5 flex items-center gap-1.5">
                  <div
                    className={`h-1.5 w-8 rounded-full bg-gradient-to-r ${stat.color}`}
                  />
                  <div className="h-1.5 w-4 rounded-full bg-slate-100" />
                  <div className="h-1.5 w-4 rounded-full bg-slate-100" />
                  <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Your progress
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick actions */}

        {/* Flashcard Decks — new StudyBank-inspired feature */}
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-violet-600">
                YOUR STUDY LIBRARY
              </p>
              <h2 className="mt-1.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                Flashcard Decks
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Organize your generated cards and keep your revision moving.
              </p>
            </div>

            <Link
              href="/my-flashcards"
              className="rounded-xl border border-violet-100 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50"
            >
              View all cards →
            </Link>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
            {/* Deck cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:col-span-2">
              {[
                {
                  title: "Concepts",
                  count: conceptCount,
                  description: "Understand important ideas",
                  icon: "✦",
                  color: "bg-violet-100 text-violet-700",
                  bar: "bg-violet-600",
                },
                {
                  title: "Definitions",
                  count: definitionCount,
                  description: "Remember key terminology",
                  icon: "📖",
                  color: "bg-emerald-100 text-emerald-700",
                  bar: "bg-emerald-500",
                },
                {
                  title: "Formulas",
                  count: formulaCount,
                  description: "Review important equations",
                  icon: "ƒx",
                  color: "bg-amber-100 text-amber-700",
                  bar: "bg-amber-500",
                },
                {
                  title: "All Flashcards",
                  count: cards.length,
                  description: "Your latest generated study set",
                  icon: "▤",
                  color: "bg-indigo-100 text-indigo-700",
                  bar: "bg-indigo-600",
                },
              ].map((deck) => {
                const percentage =
                  cards.length > 0
                    ? Math.round((deck.count / cards.length) * 100)
                    : 0;

                return (
                  <div
                    key={deck.title}
                    className="group rounded-[23px] border border-violet-100/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-black ${deck.color}`}
                      >
                        {deck.icon}
                      </div>

                      <span className="rounded-full bg-violet-50 px-3 py-1 text-[11px] font-extrabold text-violet-700">
                        {deck.count} {deck.count === 1 ? "card" : "cards"}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-black text-slate-900">
                      {deck.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {deck.description}
                    </p>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${deck.bar}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                      <span>Share of study set</span>
                      <span>{percentage}%</span>
                    </div>

                    <Link
                      href={
                        deck.title === "All Flashcards"
                          ? "/my-flashcards"
                          : "/study-cards"
                      }
                      className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-extrabold text-violet-700"
                    >
                      <span>
                        {deck.title === "All Flashcards"
                          ? "Open collection"
                          : "Study deck"}
                      </span>
                      <span className="transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Today's study queue */}
            <aside className="rounded-[23px] border border-violet-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-lg text-violet-700">
                  ✧
                </div>
                <div>
                  <h3 className="font-black text-slate-900">
                    Today&apos;s Study Queue
                  </h3>
                  <p className="text-xs text-slate-500">
                    Your current study set
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
                <p className="text-xs font-bold text-slate-500">
                  Cards available to review
                </p>
                <p className="mt-2 text-4xl font-black tracking-tight text-violet-700">
                  {cards.length}
                </p>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600"
                    style={{ width: cards.length > 0 ? "100%" : "0%" }}
                  />
                </div>

                <p className="mt-2 text-[11px] font-medium text-slate-500">
                  {cards.length > 0
                    ? "Your generated cards are ready for revision."
                    : "Generate a study set to begin reviewing."}
                </p>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  { label: "Concepts", count: conceptCount, dot: "bg-violet-500" },
                  {
                    label: "Definitions",
                    count: definitionCount,
                    dot: "bg-emerald-500",
                  },
                  { label: "Formulas", count: formulaCount, dot: "bg-amber-500" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                      <span className="text-sm font-medium text-slate-600">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-slate-800">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => router.push("/study-cards")}
                disabled={cards.length === 0}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-200/70 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                Start Review <span className="ml-1">→</span>
              </button>

              <p className="mt-3 text-center text-[11px] leading-5 text-slate-400">
                Review your cards at your own pace.
              </p>
            </aside>
          </div>
        </section>


        <section className="mt-10">
          <div className="mb-5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-violet-600">
              KEEP THE MOMENTUM
            </p>
            <h2 className="mt-1.5 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
              What would you like to do?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Everything you need for your next study session.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {actions.map((action) => (
              <Link
                key={action.title}
                href={action.href}
                className={`group relative overflow-hidden rounded-[24px] border border-white bg-white/90 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${action.border} ${action.glow}`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-[19px] text-3xl transition duration-300 group-hover:rotate-[-5deg] group-hover:scale-110 ${action.iconBg}`}
                  >
                    {action.icon}
                  </div>
                  <span className="text-xs font-black tracking-widest text-slate-200 transition group-hover:text-slate-400">
                    {action.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-black tracking-tight text-slate-900">
                  {action.title}
                </h3>
                <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">
                  {action.description}
                </p>

                <div
                  className={`mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-extrabold ${action.text}`}
                >
                  <span>{action.link}</span>
                  <span className="transition duration-200 group-hover:translate-x-1.5">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Status */}
        <section className="relative mt-8 overflow-hidden rounded-[23px] border border-violet-100 bg-gradient-to-r from-white via-violet-50/70 to-indigo-50/70 p-5 shadow-sm sm:p-6">
          <div className="absolute -right-8 -top-12 h-32 w-32 rounded-full bg-violet-100/70 blur-2xl" />
          <div className="relative flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[17px] bg-white text-2xl shadow-sm">
              ✨
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-slate-900">
                  Your learning space
                </h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
                  STATUS
                </span>
              </div>
              <p role="status" className="mt-1.5 text-sm leading-6 text-slate-500">
                {message}
              </p>
            </div>
          </div>
        </section>

        {/* Empty state */}
        {cards.length === 0 && (
          <section className="relative mt-5 flex flex-col gap-5 overflow-hidden rounded-[25px] border border-violet-100 bg-gradient-to-r from-white via-violet-50/80 to-indigo-50/80 p-5 shadow-sm transition duration-300 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/60 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-violet-200/30 blur-2xl" />

            <div className="relative flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[17px] border border-violet-100 bg-white text-violet-600 shadow-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 18h6" />
                  <path d="M10 22h4" />
                  <path d="M15.1 14.5A7 7 0 1 0 8.9 14.5c.8.6 1.1 1.3 1.1 2.5h4c0-1.2.3-1.9 1.1-2.5Z" />
                  <path d="M12 2v1" />
                  <path d="m4.9 4.9.7.7" />
                  <path d="M19.1 4.9l-.7.7" />
                </svg>
              </div>

              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-white/80 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-violet-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                  Start learning
                </span>

                <h3 className="mt-2 font-extrabold tracking-tight text-slate-900">
                  Your first study set is waiting!
                </h3>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
                  Upload a lecture and generate flashcards to start building
                  your personal revision collection.
                </p>
              </div>
            </div>

            <button
              onClick={() => router.push("/upload-lectures")}
              className="group relative shrink-0 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-200/70 transition duration-200 hover:-translate-y-0.5 hover:from-violet-700 hover:to-indigo-700 hover:shadow-xl hover:shadow-violet-200"
            >
              Create study set
              <span className="ml-2 inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </section>
        )}
      </section>
    </main>
  );
}
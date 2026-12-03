"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = "http://127.0.0.1:8000";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  category?: string;
};

type UserProfile = {
  username?: string;
  email?: string;
};

function ProfileIcon({
  name,
  size = 22,
}: {
  name: string;
  size?: number;
}) {
  const props = {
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
    case "home":
      return (
        <svg {...props}>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v12h14V9M9 21v-7h6v7" />
        </svg>
      );
    case "upload":
      return (
        <svg {...props}>
          <path d="M12 16V4m-5 5 5-5 5 5" />
          <path d="M4 16v4h16v-4" />
        </svg>
      );
    case "cards":
      return (
        <svg {...props}>
          <rect x="4" y="3" width="13" height="16" rx="2" />
          <path d="M8 7h5M8 11h5M8 21h11a2 2 0 0 0 2-2V7" />
        </svg>
      );
    case "user":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      );
    case "logout":
      return (
        <svg {...props}>
          <path d="M10 17l5-5-5-5M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </svg>
      );
    case "mail":
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "study":
      return (
        <svg {...props}>
          <path d="M2 9.5 12 4l10 5.5-10 5.5L2 9.5Z" />
          <path d="M6 12v5c4 3 8 3 12 0v-5M22 9.5V16" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

export default function ProfilePage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [message, setMessage] = useState("Loading your profile...");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setMessage("Loading your profile...");

    const token = localStorage.getItem("audio_flash_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const [profileResponse, cardsResponse] = await Promise.all([
        fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/flashcards/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (
        profileResponse.status === 401 ||
        profileResponse.status === 403 ||
        cardsResponse.status === 401 ||
        cardsResponse.status === 403
      ) {
        localStorage.removeItem("audio_flash_token");
        router.replace("/login");
        return;
      }

      if (!profileResponse.ok) {
        throw new Error("Unable to retrieve your account information.");
      }

      const user: UserProfile = await profileResponse.json();

      setUsername(user.username || "Student");
      setEmail(user.email || "Email not available");

      if (cardsResponse.ok) {
        const data = await cardsResponse.json();
        const loadedCards: Flashcard[] = Array.isArray(data)
          ? data
          : Array.isArray(data.flashcards)
            ? data.flashcards
            : [];

        setCards(loadedCards);
      }

      setMessage("Your account information is up to date.");
    } catch {
      setMessage(
        "Could not connect to the backend. Check that your backend is running and try again."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;

    async function loadSafely() {
      await loadProfile();
    }

    if (active) {
      loadSafely();
    }

    return () => {
      active = false;
    };
  }, [loadProfile]);

  function logout() {
    setLoggingOut(true);
    localStorage.removeItem("audio_flash_token");
    localStorage.removeItem("audio_flash_current_card_ids");
    router.replace("/login");
  }

  const initial = username.trim()
    ? username.trim().charAt(0).toUpperCase()
    : "S";

  const categoryCount = new Set(
    cards.map((card) => card.category?.trim()).filter(Boolean)
  ).size;

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: "home" },
    { href: "/upload-lectures", label: "Upload Lectures", icon: "upload" },
    { href: "/my-flashcards", label: "My Flashcards", icon: "cards" },
    { href: "/study-cards", label: "Study Mode", icon: "study" },
    { href: "/profile", label: "My Profile", icon: "user" },
  ];

  return (
    <main className="min-h-screen bg-[#f8f7ff] text-slate-800">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-violet-100 bg-white px-5 py-8 lg:flex lg:flex-col">
          <Link href="/dashboard" className="flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
              <ProfileIcon name="cards" size={24} />
            </div>
            <div>
              <p className="text-xl font-extrabold tracking-tight text-slate-900">
                Audio<span className="text-violet-600">Flash</span>
              </p>
              <p className="text-xs text-slate-500">Learn smarter</p>
            </div>
          </Link>

          <p className="mb-3 mt-11 px-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const active = item.href === "/profile";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200"
                      : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                  }`}
                >
                  <ProfileIcon name={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-5 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <ProfileIcon name="shield" size={23} />
            </div>
            <h3 className="mt-3 font-bold">Your learning space</h3>
            <p className="mt-2 text-sm leading-6 text-violet-100">
              Keep your lecture notes, flashcards, and study sessions together.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
                <ProfileIcon name="cards" />
              </div>
              <span className="text-lg font-extrabold">
                Audio<span className="text-violet-600">Flash</span>
              </span>
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-violet-700"
            >
              Dashboard
            </Link>
          </div>

          <div className="mx-auto max-w-5xl">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition hover:text-violet-900"
            >
              ← Back to Dashboard
            </Link>

            <div className="mt-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-3 py-1.5 text-xs font-bold text-violet-700">
                <ProfileIcon name="user" size={15} />
                YOUR ACCOUNT
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                My Profile
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                Manage your account and see your learning workspace at a glance.
              </p>
            </div>

            {/* Profile banner */}
            <section className="relative mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-6 text-white shadow-xl shadow-violet-200/70 sm:p-9">
              <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-white/5" />

              <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/30 bg-white/15 text-4xl font-extrabold shadow-lg backdrop-blur-sm">
                  {loading ? "…" : initial}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-violet-100">
                    Welcome to your profile
                  </p>
                  <h2 className="mt-1 break-words text-2xl font-extrabold sm:text-3xl">
                    {loading ? "Loading..." : username}
                  </h2>
                  <p className="mt-2 break-all text-sm text-violet-100">
                    {loading ? "Retrieving your account details" : email}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                    <span className="h-2 w-2 rounded-full bg-emerald-300" />
                    Audio Flash account
                  </div>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 backdrop-blur-sm">
                  <p className="text-sm text-violet-100">Your workspace</p>
                  <p className="mt-1 text-2xl font-extrabold">
                    {loading ? "…" : cards.length}
                  </p>
                  <p className="text-xs text-violet-100">saved flashcards</p>
                </div>
              </div>
            </section>

            {/* Learning statistics */}
            <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">
                    Total flashcards
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-xl">
                    🗂️
                  </span>
                </div>
                <p className="mt-4 text-3xl font-extrabold text-violet-700">
                  {loading ? "—" : cards.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Cards available in your account
                </p>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">
                    Categories
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-100 text-xl">
                    🏷️
                  </span>
                </div>
                <p className="mt-4 text-3xl font-extrabold text-fuchsia-600">
                  {loading ? "—" : categoryCount}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Different card categories
                </p>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">
                    Account status
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-xl">
                    ✓
                  </span>
                </div>
                <p className="mt-4 text-xl font-extrabold text-emerald-700">
                  {loading ? "Checking..." : "Connected"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Profile and login session
                </p>
              </div>
            </section>

            {/* Account details and security */}
            <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
              <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <ProfileIcon name="user" size={23} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Personal Information
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Your registered account details.
                    </p>
                  </div>
                </div>

                <div className="mt-7 space-y-5">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <ProfileIcon name="user" size={17} />
                      Username
                    </div>
                    <p className="mt-2 break-words font-bold text-slate-900">
                      {loading ? "Loading..." : username || "Not available"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <ProfileIcon name="mail" size={17} />
                      Email Address
                    </div>
                    <p className="mt-2 break-all font-bold text-slate-900">
                      {loading ? "Loading..." : email || "Not available"}
                    </p>
                  </div>
                </div>

                <div
                  className={`mt-5 rounded-xl px-4 py-3 text-sm ${
                    message.startsWith("Could not")
                      ? "border border-amber-100 bg-amber-50 text-amber-800"
                      : "border border-violet-100 bg-violet-50 text-violet-700"
                  }`}
                  role="status"
                >
                  {message}
                </div>

                {!loading && message.startsWith("Could not") && (
                  <button
                    type="button"
                    onClick={loadProfile}
                    className="mt-4 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white transition hover:bg-violet-700"
                  >
                    Try Again
                  </button>
                )}
              </section>

              <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  <ProfileIcon name="shield" size={23} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Account & Security
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your profile is linked to your current Audio Flash login.
                </p>

                <div className="mt-6 rounded-xl border border-violet-100 bg-violet-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 text-violet-700">
                      <ProfileIcon name="shield" size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Signed-in session
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Log out when you finish using your account on this device.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  disabled={loggingOut}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <ProfileIcon name="logout" size={19} />
                  {loggingOut ? "Logging out..." : "Log Out"}
                </button>

                <p className="mt-3 text-center text-xs text-slate-400">
                  You can log in again whenever you need to study.
                </p>
              </section>
            </div>

            {/* Quick links */}
            <section className="mt-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-7">
              <h3 className="text-lg font-bold text-slate-900">
                Continue Learning
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Quickly return to your study workspace.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/upload-lectures"
                  className="group flex items-center gap-4 rounded-xl border border-violet-100 p-4 transition hover:border-violet-300 hover:bg-violet-50"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <ProfileIcon name="upload" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">Upload a Lecture</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create flashcards from lecture content.
                    </p>
                  </div>
                  <span className="text-violet-600 transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>

                <Link
                  href="/my-flashcards"
                  className="group flex items-center gap-4 rounded-xl border border-violet-100 p-4 transition hover:border-violet-300 hover:bg-violet-50"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <ProfileIcon name="cards" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">My Flashcards</p>
                    <p className="mt-1 text-xs text-slate-500">
                      View and reveal your saved study cards.
                    </p>
                  </div>
                  <span className="text-violet-600 transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>

                <Link
                  href="/study-cards"
                  className="group flex items-center gap-4 rounded-xl border border-violet-100 p-4 transition hover:border-violet-300 hover:bg-violet-50 sm:col-span-2"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-700">
                    <ProfileIcon name="study" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900">Start Study Mode</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Practice active recall with your flashcards.
                    </p>
                  </div>
                  <span className="text-violet-600 transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </div>
            </section>

            <footer className="py-8 text-center text-xs text-slate-400">
              Audio Flash · Learn smarter, one card at a time.
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}

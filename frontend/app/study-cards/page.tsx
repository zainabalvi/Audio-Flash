"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =    process.env.NEXT_PUBLIC_API_URL ||"http://127.0.0.1:8000";
const TOKEN_KEY = "audio_flash_token";
const CURRENT_CARD_IDS_KEY = "audio_flash_current_card_ids";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  category?: string;
};

export default function StudyCardsPage() {
  const router = useRouter();

  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCards() {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const savedIds = localStorage.getItem(CURRENT_CARD_IDS_KEY);
        const parsedIds: unknown = savedIds ? JSON.parse(savedIds) : [];

        if (
          !Array.isArray(parsedIds) ||
          parsedIds.length === 0 ||
          !parsedIds.every(
            (id) => typeof id === "number" && Number.isFinite(id)
          )
        ) {
          setError(
            "No latest flashcards found. Please upload a lecture and generate flashcards first."
          );
          return;
        }

        const response = await fetch(`${API_URL}/api/flashcards/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem(TOKEN_KEY);
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Could not load your flashcards.");
        }

        const data = await response.json();

        const savedCards: Flashcard[] = Array.isArray(data)
          ? data
          : Array.isArray(data.flashcards)
            ? data.flashcards
            : [];

        const latestIds = new Set<number>(parsedIds);
        const latestCards = savedCards.filter((card) =>
          latestIds.has(card.id)
        );

        if (cancelled) return;

        if (latestCards.length === 0) {
          setError(
            "Your latest flashcards could not be found. Please generate them again."
          );
          return;
        }

        setCards(latestCards);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load flashcards. Please check that your backend is running."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCards();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const currentCard = cards[currentIndex];

  const progress =
    cards.length > 0
      ? Math.round(((currentIndex + 1) / cards.length) * 100)
      : 0;

  function previousCard() {
    if (currentIndex > 0) {
      setCurrentIndex((index) => index - 1);
      setShowAnswer(false);
    }
  }

  function nextCard() {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((index) => index + 1);
      setShowAnswer(false);
    }
  }

  function shuffleCards() {
    setCards((previousCards) => {
      const shuffled = [...previousCards];

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      return shuffled;
    });

    setCurrentIndex(0);
    setShowAnswer(false);
  }

  function restartStudy() {
    setCurrentIndex(0);
    setShowAnswer(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 text-slate-800">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-xl text-white shadow-md">
              ✨
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">
                Audio <span className="text-violet-700">Flash</span>
              </p>
              <p className="text-xs text-slate-500">
                Learn smarter, remember longer
              </p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            >
              Dashboard
            </Link>
            <Link
              href="/my-flashcards"
              className="rounded-lg px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            >
              My Flashcards
            </Link>
            <Link
              href="/profile"
              className="rounded-lg px-3 py-2 text-slate-600 hover:bg-violet-50 hover:text-violet-700"
            >
              My Profile
            </Link>
          </nav>
        </header>

        <section className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-fuchsia-600 p-7 text-white shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm">
                🧠 Focus mode
              </span>
              <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                Study Cards
              </h1>
              <p className="mt-3 max-w-xl leading-7 text-violet-100">
                Practice active recall, reveal answers, and move through your
                latest lecture flashcards at your own pace.
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 items-center justify-center self-start rounded-3xl border border-white/20 bg-white/10 text-5xl sm:self-center">
              📚
            </div>
          </div>
        </section>

        {loading && (
          <section className="mt-8 rounded-3xl border border-violet-100 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
            <p className="mt-5 font-semibold text-slate-700">
              Preparing your study session...
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Loading your latest flashcards
            </p>
          </section>
        )}

        {!loading && error && (
          <section className="mt-8 rounded-3xl border border-violet-100 bg-white p-7 shadow-sm sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
              📋
            </div>
            <h2 className="mt-5 text-xl font-extrabold text-slate-900">
              Your study session is not ready
            </h2>
            <p className="mt-3 leading-7 text-slate-600">{error}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 font-bold text-white shadow-md hover:opacity-90"
              >
                Generate Flashcards
              </Link>
              <Link
                href="/my-flashcards"
                className="rounded-xl border border-violet-200 px-5 py-3 font-semibold text-violet-700 hover:bg-violet-50"
              >
                View All Flashcards
              </Link>
            </div>
          </section>
        )}

        {!loading && !error && cards.length > 0 && currentCard && (
          <>
            <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Study cards</p>
                <p className="mt-2 text-3xl font-extrabold text-violet-700">
                  {cards.length}
                </p>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Current card</p>
                <p className="mt-2 text-3xl font-extrabold text-violet-700">
                  {currentIndex + 1}
                  <span className="text-base font-medium text-slate-400">
                    {" "}/ {cards.length}
                  </span>
                </p>
              </div>

              <div className="col-span-2 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:col-span-1">
                <p className="text-sm text-slate-500">Progress</p>
                <p className="mt-2 text-3xl font-extrabold text-fuchsia-600">
                  {progress}%
                </p>
              </div>
            </section>

            <section className="mt-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider text-violet-700">
                    Your latest flashcards
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Think first, then reveal the answer.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={shuffleCards}
                  className="rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
                >
                  🔀 Shuffle cards
                </button>
              </div>

              <div
                className="h-2.5 overflow-hidden rounded-full bg-violet-100"
                role="progressbar"
                aria-label="Study progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAnswer((value) => !value)}
                aria-label={showAnswer ? "Show question" : "Reveal answer"}
                className="group mt-6 min-h-[360px] w-full rounded-3xl border border-violet-100 bg-white p-6 text-left shadow-lg shadow-violet-100/60 transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl sm:min-h-[390px] sm:p-10"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-violet-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-violet-700">
                    {currentCard.category || "Study Card"}
                  </span>

                  <span className="rounded-full bg-fuchsia-50 px-3 py-1.5 text-xs font-semibold text-fuchsia-700">
                    {showAnswer ? "✓ Answer revealed" : "Tap to reveal"}
                  </span>
                </div>

                <div className="mt-12">
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-violet-600">
                    {showAnswer ? "The answer" : "Your question"}
                  </p>
                  <h2 className="mt-5 whitespace-pre-wrap break-words text-2xl font-bold leading-relaxed text-slate-900 sm:text-3xl">
                    {showAnswer ? currentCard.answer : currentCard.question}
                  </h2>
                </div>

                <div className="mt-12 flex items-center gap-3 border-t border-violet-100 pt-5 text-sm text-slate-500">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-lg">
                    {showAnswer ? "💡" : "🤔"}
                  </span>
                  <span>
                    {showAnswer
                      ? "Review the answer, then continue to the next card."
                      : "Try to answer from memory before revealing the solution."}
                  </span>
                </div>
              </button>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={previousCard}
                  disabled={currentIndex === 0}
                  className="rounded-xl border border-violet-200 bg-white px-5 py-3.5 font-bold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ← Previous
                </button>

                <button
                  type="button"
                  onClick={() => setShowAnswer((value) => !value)}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5 font-bold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {showAnswer ? "Show Question" : "Reveal Answer"}
                </button>

                <button
                  type="button"
                  onClick={nextCard}
                  disabled={currentIndex === cards.length - 1}
                  className="rounded-xl border border-violet-200 bg-white px-5 py-3.5 font-bold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next →
                </button>
              </div>

              {currentIndex === cards.length - 1 && (
                <div className="mt-6 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-fuchsia-50 p-6 text-center">
                  <div className="text-3xl">🎉</div>
                  <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                    You reached the last card!
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Great work. Review your cards again or shuffle them for a
                    new round.
                  </p>
                  <button
                    type="button"
                    onClick={restartStudy}
                    className="mt-4 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
                  >
                    Study Again
                  </button>
                </div>
              )}

              <div className="mt-6 text-center">
                <Link
                  href="/my-flashcards"
                  className="font-semibold text-violet-700 hover:underline"
                >
                  View all my flashcards →
                </Link>
              </div>
            </section>
          </>
        )}

        <footer className="mt-10 border-t border-violet-100 py-6 text-center text-sm text-slate-500">
          Made for better learning with{" "}
          <span className="font-bold text-violet-700">Audio Flash</span> ✨
        </footer>
      </div>
    </main>
  );
}

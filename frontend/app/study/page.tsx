"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  category?: string;
};

export default function StudyPage() {
  const router = useRouter();

  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const [knownCards, setKnownCards] = useState<number[]>([]);

  const loadCards = useCallback(async () => {
    setLoading(true);
    setError("");

    const token = localStorage.getItem("audio_flash_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const response = await fetch(
       `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/api/flashcards/`, 
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("audio_flash_token");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Could not load your flashcards.");
      }

      const data = await response.json();

      const loadedCards: Flashcard[] = Array.isArray(data)
        ? data
        : Array.isArray(data.flashcards)
          ? data.flashcards
          : [];

      setCards(loadedCards);
      setCurrentIndex(0);
      setShowAnswer(false);
      setCompleted(false);
      setKnownCards([]);
    } catch {
      setError(
        "Unable to load your flashcards. Please check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCards();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadCards]);

  const currentCard = cards[currentIndex];

  const progress =
    cards.length > 0
      ? Math.round(((currentIndex + 1) / cards.length) * 100)
      : 0;

  const knownCount = knownCards.length;

  function goToCard(index: number) {
    if (index < 0 || index >= cards.length) return;

    setCurrentIndex(index);
    setShowAnswer(false);
    setCompleted(false);
  }

  function previousCard() {
    goToCard(currentIndex - 1);
  }

  function nextCard() {
    if (currentIndex < cards.length - 1) {
      goToCard(currentIndex + 1);
    } else {
      setCompleted(true);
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
    setCompleted(false);
  }

  function restartSession() {
    setCurrentIndex(0);
    setShowAnswer(false);
    setCompleted(false);
    setKnownCards([]);
  }

  function markKnown() {
    if (!currentCard) return;

    setKnownCards((previous) =>
      previous.includes(currentCard.id)
        ? previous
        : [...previous, currentCard.id]
    );

    nextCard();
  }

  function markForReview() {
    if (!currentCard) return;

    setKnownCards((previous) =>
      previous.filter((id) => id !== currentCard.id)
    );

    nextCard();
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        previousCard();
      } else if (event.key === "ArrowRight") {
        nextCard();
      } else if (event.key === " " && currentCard && !completed) {
        event.preventDefault();
        setShowAnswer((previous) => !previous);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <main className="min-h-screen bg-[#f8f7ff] text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 text-2xl text-white shadow-lg shadow-violet-200">
              ♬
            </div>

            <div>
              <p className="text-xl font-extrabold tracking-tight text-slate-900">
                Audio <span className="text-violet-700">Flash</span>
              </p>
              <p className="text-xs text-slate-500">
                Learn smarter, remember longer
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl border border-violet-200 px-4 py-2.5 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
          >
            ← Dashboard
          </Link>
        </header>

        {/* Page introduction */}
        <section className="mt-7 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-purple-700 to-fuchsia-600 p-6 text-white shadow-xl shadow-violet-200/60 sm:p-9">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                <span>✦</span>
                ACTIVE RECALL
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Study Mode
              </h1>

              <p className="mt-3 max-w-xl leading-7 text-violet-100">
                Strengthen your memory one card at a time. Think of your
                answer first, then reveal the solution and test yourself.
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 items-center justify-center self-start rounded-3xl border border-white/20 bg-white/10 text-5xl shadow-inner sm:self-center">
              🧠
            </div>
          </div>
        </section>

        {/* Navigation */}
        <nav className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              href: "/dashboard",
              icon: "⌂",
              label: "Dashboard",
            },
            {
              href: "/upload-lectures",
              icon: "↑",
              label: "Upload Lectures",
            },
            {
              href: "/my-flashcards",
              icon: "▤",
              label: "My Flashcards",
            },
            {
              href: "/profile",
              icon: "◎",
              label: "My Profile",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                item.href === "/my-flashcards"
                  ? "border-violet-200 bg-violet-50 text-violet-800"
                  : "border-violet-100 bg-white text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
              }`}
            >
              <span className="text-xl text-violet-600">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Loading */}
        {loading && (
          <section className="mt-7 rounded-3xl border border-violet-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
            <h2 className="mt-5 text-lg font-extrabold text-slate-900">
              Preparing your study session...
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Getting your flashcards ready.
            </p>
          </section>
        )}

        {/* Error */}
        {!loading && error && (
          <section className="mt-7 rounded-3xl border border-red-100 bg-white p-8 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-3xl">
              ⚠️
            </div>

            <h2 className="mt-4 text-xl font-extrabold text-slate-900">
              Could not start your session
            </h2>

            <p className="mt-2 leading-7 text-red-600">{error}</p>

            <button
              type="button"
              onClick={loadCards}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white transition hover:bg-violet-700"
            >
              Try Again
            </button>
          </section>
        )}

        {/* Empty state */}
        {!loading && !error && cards.length === 0 && (
          <section className="mt-7 rounded-3xl border border-violet-100 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-50 text-4xl">
              🗂️
            </div>

            <h2 className="mt-5 text-2xl font-extrabold text-slate-900">
              Your study space is ready!
            </h2>

            <p className="mx-auto mt-3 max-w-md leading-7 text-slate-500">
              You do not have any flashcards yet. Upload a lecture or paste a
              transcript to generate your first study set.
            </p>

            <Link
              href="/upload-lectures"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5"
            >
              ✨ Create Flashcards
            </Link>
          </section>
        )}

        {/* Study session */}
        {!loading && !error && currentCard && (
          <>
            {/* Statistics */}
            <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total cards
                </p>
                <p className="mt-2 text-3xl font-extrabold text-violet-700">
                  {cards.length}
                </p>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Current card
                </p>
                <p className="mt-2 text-3xl font-extrabold text-violet-700">
                  {currentIndex + 1}
                  <span className="text-base font-semibold text-slate-400">
                    {" "}/ {cards.length}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Session progress
                </p>
                <p className="mt-2 text-3xl font-extrabold text-fuchsia-600">
                  {progress}%
                </p>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Marked as known
                </p>
                <p className="mt-2 text-3xl font-extrabold text-emerald-600">
                  {knownCount}
                </p>
              </div>
            </section>

            {/* Progress bar */}
            <section className="mt-7 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-slate-900">
                    Your learning journey
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Keep going — every card is a step forward.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={shuffleCards}
                  className="rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
                >
                  🔀 Shuffle cards
                </button>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-violet-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs font-semibold text-slate-500">
                <span>Card {currentIndex + 1}</span>
                <span>{progress}% complete</span>
              </div>
            </section>

            {/* Completion panel */}
            {completed ? (
              <section className="mt-7 rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-lg shadow-violet-100/60 sm:p-12">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-5xl">
                  🎉
                </div>

                <p className="mt-6 text-sm font-extrabold uppercase tracking-[0.2em] text-violet-600">
                  Session completed
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                  Amazing work!
                </h2>

                <p className="mx-auto mt-4 max-w-lg leading-7 text-slate-500">
                  You have reached the end of your study session. Review your
                  difficult cards or shuffle the deck for another round.
                </p>

                <div className="mx-auto mt-7 grid max-w-md grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-violet-50 p-5">
                    <p className="text-sm text-slate-500">Cards studied</p>
                    <p className="mt-2 text-3xl font-extrabold text-violet-700">
                      {cards.length}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 p-5">
                    <p className="text-sm text-slate-500">Marked as known</p>
                    <p className="mt-2 text-3xl font-extrabold text-emerald-600">
                      {knownCount}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={restartSession}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5"
                  >
                    ↻ Study Again
                  </button>

                  <button
                    type="button"
                    onClick={shuffleCards}
                    className="rounded-xl border border-violet-200 bg-white px-6 py-3.5 font-bold text-violet-700 transition hover:bg-violet-50"
                  >
                    🔀 Shuffle & Restart
                  </button>

                  <Link
                    href="/my-flashcards"
                    className="rounded-xl border border-violet-200 bg-white px-6 py-3.5 font-bold text-violet-700 transition hover:bg-violet-50"
                  >
                    View My Flashcards
                  </Link>
                </div>
              </section>
            ) : (
              <>
                {/* Flashcard */}
                <section className="mt-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-violet-700">
                        Your study card
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Click the card or reveal button to flip its content.
                      </p>
                    </div>

                    <span className="rounded-full border border-violet-100 bg-white px-4 py-2 text-sm font-bold text-slate-600">
                      {currentCard.category || "General"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAnswer((value) => !value)}
                    aria-label={
                      showAnswer ? "Show question" : "Reveal answer"
                    }
                    className="group relative flex min-h-[390px] w-full flex-col overflow-hidden rounded-3xl border border-violet-100 bg-white p-6 text-left shadow-xl shadow-violet-100/60 transition duration-300 hover:border-violet-300 hover:shadow-2xl sm:min-h-[420px] sm:p-10"
                  >
                    <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-fuchsia-100/50 blur-3xl transition group-hover:bg-violet-200/60" />
                    <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-violet-100/60 blur-3xl" />

                    <div className="relative flex w-full flex-wrap items-center justify-between gap-3">
                      <span className="rounded-full bg-violet-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-violet-700">
                        {showAnswer ? "Answer" : "Question"}
                      </span>

                      <span className="rounded-full bg-fuchsia-50 px-3 py-2 text-xs font-bold text-fuchsia-700">
                        {showAnswer ? "✓ Answer revealed" : "✦ Tap to reveal"}
                      </span>
                    </div>

                    <div className="relative flex flex-1 flex-col justify-center py-10">
                      <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-600">
                        {showAnswer
                          ? "Here is the solution"
                          : "Think before you reveal"}
                      </p>

                      <h2 className="mt-6 whitespace-pre-wrap break-words text-2xl font-extrabold leading-relaxed text-slate-900 sm:text-3xl lg:text-4xl">
                        {showAnswer
                          ? currentCard.answer
                          : currentCard.question}
                      </h2>
                    </div>

                    <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-violet-100 pt-5">
                      <span className="text-sm leading-6 text-slate-500">
                        {showAnswer
                          ? "Review the answer and decide how well you remembered it."
                          : "Try recalling the answer from memory."}
                      </span>

                      <span className="text-lg text-violet-600">
                        {showAnswer ? "💡" : "🤔"}
                      </span>
                    </div>
                  </button>

                  {/* Navigation controls */}
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={previousCard}
                      disabled={currentIndex === 0}
                      className="rounded-xl border border-violet-200 bg-white px-5 py-4 font-bold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ← Previous
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAnswer((value) => !value)}
                      className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                    >
                      {showAnswer ? "Show Question" : "Reveal Answer"}
                    </button>

                    <button
                      type="button"
                      onClick={nextCard}
                      className="rounded-xl border border-violet-200 bg-white px-5 py-4 font-bold text-violet-700 transition hover:bg-violet-50"
                    >
                      {currentIndex === cards.length - 1
                        ? "Finish Session ✓"
                        : "Next Card →"}
                    </button>
                  </div>

                  {/* Self-assessment */}
                  {showAnswer && (
                    <section className="mt-5 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <h3 className="font-extrabold text-slate-900">
                            How well did you remember?
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            Mark this card based on your recall.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={markForReview}
                            className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 font-bold text-amber-800 transition hover:bg-amber-100"
                          >
                            ↻ Review Again
                          </button>

                          <button
                            type="button"
                            onClick={markKnown}
                            className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700"
                          >
                            ✓ I Knew It
                          </button>
                        </div>
                      </div>
                    </section>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-400">
                    <span>← Previous card</span>
                    <span>Space: reveal answer</span>
                    <span>Next card →</span>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        <footer className="mt-10 border-t border-violet-100 py-6 text-center text-sm text-slate-500">
          Made for better learning with{" "}
          <span className="font-extrabold text-violet-700">Audio Flash</span>{" "}
          ✨
        </footer>
      </div>
    </main>
  );
}


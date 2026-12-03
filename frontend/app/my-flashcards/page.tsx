
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = "http://127.0.0.1:8000";
const TOKEN_KEY = "audio_flash_token";
const CURRENT_CARD_IDS_KEY = "audio_flash_current_card_ids";

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  category?: string | null;
};

type EditValues = {
  question: string;
  answer: string;
  category: string;
};

export default function MyFlashcardsPage() {
  const router = useRouter();

  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [revealedCards, setRevealedCards] = useState<number[]>([]);
  const [viewCard, setViewCard] = useState<Flashcard | null>(null);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [editValues, setEditValues] = useState<EditValues>({
    question: "",
    answer: "",
    category: "concept",
  });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadFlashcards = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/flashcards/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem(TOKEN_KEY);
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Could not load your flashcards.");
      }

      const data: unknown = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("The server returned an unexpected flashcard format.");
      }

      const allCards = data as Flashcard[];
      const savedIds = localStorage.getItem(CURRENT_CARD_IDS_KEY);

      // Display only the latest generated set when its IDs are available.
      // Older flashcards remain saved in the backend database.
      if (savedIds !== null) {
        try {
          const ids: unknown = JSON.parse(savedIds);

          if (Array.isArray(ids)) {
            const latestIds = new Set(
              ids.map((id) => String(id))
            );

            setFlashcards(
              allCards.filter((card) => latestIds.has(String(card.id)))
            );
          } else {
            setFlashcards(allCards);
          }
        } catch {
          setFlashcards(allCards);
        }
      } else {
        // If the user has never generated a tracked set, show all cards.
        setFlashcards(allCards);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadFlashcards();
  }, [loadFlashcards]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          flashcards
            .map((card) => card.category || "concept")
            .filter(Boolean)
        )
      ),
    ],
    [flashcards]
  );

  const filteredCards = useMemo(() => {
    const term = search.trim().toLowerCase();

    return flashcards.filter((card) => {
      const matchesSearch =
        card.question.toLowerCase().includes(term) ||
        card.answer.toLowerCase().includes(term);

      const category = card.category || "concept";
      const matchesCategory =
        categoryFilter === "All" || category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [flashcards, search, categoryFilter]);

  function toggleReveal(id: number) {
    setRevealedCards((current) =>
      current.includes(id)
        ? current.filter((cardId) => cardId !== id)
        : [...current, id]
    );
  }

  function startEditing(card: Flashcard) {
    setEditingCard(card);
    setEditValues({
      question: card.question,
      answer: card.answer,
      category: card.category || "concept",
    });
    setViewCard(null);
    setError("");
    setSuccess("");
  }

  async function saveEdit() {
    if (!editingCard) return;

    if (!editValues.question.trim() || !editValues.answer.trim()) {
      setError("Question and answer cannot be empty.");
      return;
    }

    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      router.replace("/login");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/flashcards/${editingCard.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: editValues.question.trim(),
            answer: editValues.answer.trim(),
            category: editValues.category,
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Could not update flashcard (${response.status}).`
        );
      }

      let updatedCard: Flashcard;

      try {
        updatedCard = await response.json();
      } catch {
        updatedCard = {
          ...editingCard,
          question: editValues.question.trim(),
          answer: editValues.answer.trim(),
          category: editValues.category,
        };
      }

      setFlashcards((current) =>
        current.map((card) =>
          card.id === editingCard.id
            ? {
                ...card,
                ...updatedCard,
                question: updatedCard.question ?? editValues.question.trim(),
                answer: updatedCard.answer ?? editValues.answer.trim(),
                category: updatedCard.category ?? editValues.category,
              }
            : card
        )
      );

      setEditingCard(null);
      setSuccess("Flashcard updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update flashcard."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteCard(card: Flashcard) {
    const confirmed = window.confirm(
      `Delete this flashcard?\n\n${card.question}\n\nThis permanently deletes this card from your database.`
    );

    if (!confirmed) return;

    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      router.replace("/login");
      return;
    }

    setDeletingId(card.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/flashcards/${card.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Could not delete flashcard (${response.status}).`
        );
      }

      setFlashcards((current) =>
        current.filter((item) => item.id !== card.id)
      );
      setRevealedCards((current) =>
        current.filter((id) => id !== card.id)
      );

      // Keep the latest-set list in sync without deleting other cards.
      const savedIds = localStorage.getItem(CURRENT_CARD_IDS_KEY);

      if (savedIds) {
        try {
          const ids: unknown = JSON.parse(savedIds);

          if (Array.isArray(ids)) {
            localStorage.setItem(
              CURRENT_CARD_IDS_KEY,
              JSON.stringify(ids.filter((id) => String(id) !== String(card.id)))
            );
          }
        } catch {
          // The card was deleted successfully; ignore malformed local data.
        }
      }

      setSuccess("Flashcard deleted successfully.");
      if (viewCard?.id === card.id) setViewCard(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete flashcard."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function categoryLabel(category?: string | null) {
    return (category || "concept").replaceAll("_", " ");
  }

  return (
    <div className="min-h-screen bg-[#f8f7ff] text-slate-800">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-violet-100 bg-white p-6 md:flex">
          <Link href="/dashboard" className="mb-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-2xl font-black text-white shadow-lg">
              ♬
            </div>
            <div>
              <p className="text-xl font-black text-violet-950">AudioFlash</p>
              <p className="text-[10px] font-bold tracking-[0.2em] text-violet-500">
                YOUR AI STUDY PARTNER
              </p>
            </div>
          </Link>

          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            {[
              { label: "Dashboard", href: "/dashboard", icon: "⌂" },
              { label: "Upload Lectures", href: "/upload-lectures", icon: "♫" },
              { label: "My Flashcards", href: "/my-flashcards", icon: "▤" },
              { label: "Study Mode", href: "/study-cards", icon: "✧" },
              { label: "Lecture History", href: "/lecture-history", icon: "◷" },
              { label: "Profile", href: "/profile", icon: "◎" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  item.href === "/my-flashcards"
                    ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                    : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 p-5 text-white">
            <p className="text-sm font-bold">Small study sessions.</p>
            <p className="text-sm font-bold">Big achievements.</p>
            <p className="mt-3 text-xs leading-5 text-violet-100">
              Keep learning one flashcard at a time.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-sm font-semibold text-violet-600">
                  YOUR STUDY LIBRARY
                </p>
                <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  My Flashcards
                </h1>
                <p className="mt-2 text-slate-500">
                  Review, edit, and organize your lecture flashcards.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
                >
                  ← Dashboard
                </Link>
                <Link
                  href="/upload-lectures"
                  className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
                >
                  + Generate Cards
                </Link>
              </div>
            </div>

            <div className="mb-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Cards in this set
                </p>
                <p className="mt-2 text-3xl font-black text-violet-700">
                  {flashcards.length}
                </p>
              </div>
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Answers revealed
                </p>
                <p className="mt-2 text-3xl font-black text-indigo-600">
                  {revealedCards.filter((id) =>
                    flashcards.some((card) => card.id === id)
                  ).length}
                </p>
              </div>
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-500">
                  Matching cards
                </p>
                <p className="mt-2 text-3xl font-black text-fuchsia-600">
                  {filteredCards.length}
                </p>
              </div>
            </div>

            <div className="mb-6 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="grid gap-4 md:grid-cols-[1fr_220px_auto]">
                <div>
                  <label
                    htmlFor="card-search"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Search flashcards
                  </label>
                  <input
                    id="card-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search questions or answers..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="category-filter"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Category
                  </label>
                  <select
                    id="category-filter"
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category === "All"
                          ? "All categories"
                          : categoryLabel(category)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSearch("");
                      setCategoryFilter("All");
                    }}
                    className="w-full rounded-xl border border-violet-200 px-4 py-3 font-bold text-violet-700 transition hover:bg-violet-50 md:w-auto"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
              >
                {success}
              </div>
            )}

            {loading ? (
              <div className="rounded-2xl border border-violet-100 bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
                <p className="font-semibold text-slate-600">
                  Loading your flashcards...
                </p>
              </div>
            ) : flashcards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-violet-200 bg-white px-6 py-16 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-3xl">
                  ▤
                </div>
                <h2 className="text-xl font-black text-slate-800">
                  No flashcards in your latest set
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Upload a lecture or paste a transcript to generate a fresh set
                  of interactive flashcards.
                </p>
                <Link
                  href="/upload-lectures"
                  className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 font-bold text-white transition hover:bg-violet-700"
                >
                  Generate flashcards
                </Link>
              </div>
            ) : filteredCards.length === 0 ? (
              <div className="rounded-2xl border border-violet-100 bg-white px-6 py-12 text-center">
                <h2 className="text-lg font-bold text-slate-800">
                  No matching flashcards
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Try another search term or category.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
                {filteredCards.map((card, index) => {
                  const isRevealed = revealedCards.includes(card.id);

                  return (
                    <article
                      key={card.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/70"
                    >
                      <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />

                      <div className="flex items-center justify-between px-5 pt-5">
                        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold capitalize text-violet-700">
                          {categoryLabel(card.category)}
                        </span>
                        <span className="text-xs font-bold text-slate-400">
                          CARD {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="flex-1 px-5 py-5">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Question
                        </p>
                        <h2 className="whitespace-pre-wrap break-words text-lg font-bold leading-7 text-slate-800">
                          {card.question}
                        </h2>

                        <div className="my-5 border-t border-dashed border-violet-100" />

                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-500">
                          Answer
                        </p>

                        {isRevealed ? (
                          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                            {card.answer}
                          </p>
                        ) : (
                          <p className="text-sm italic leading-6 text-slate-400">
                            Reveal the answer when you are ready to check your
                            understanding.
                          </p>
                        )}

                        <button
                          onClick={() => toggleReveal(card.id)}
                          className="mt-4 text-sm font-bold text-violet-700 transition hover:text-violet-900"
                        >
                          {isRevealed ? "Hide answer ↑" : "Reveal answer ↓"}
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-violet-50 bg-violet-50/50 p-4">
                        <button
                          onClick={() => {
                            setViewCard(card);
                            setError("");
                            setSuccess("");
                          }}
                          className="rounded-lg border border-violet-200 bg-white px-2 py-2.5 text-sm font-bold text-violet-700 transition hover:bg-violet-100"
                        >
                          View
                        </button>
                        <button
                          onClick={() => startEditing(card)}
                          className="rounded-lg bg-violet-600 px-2 py-2.5 text-sm font-bold text-white transition hover:bg-violet-700"
                        >
                          Edit
                        </button>
                        <button
                          disabled={deletingId === card.id}
                          onClick={() => void deleteCard(card)}
                          className="rounded-lg border border-rose-200 bg-white px-2 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === card.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
              <p>
                Showing {filteredCards.length} of {flashcards.length} cards
              </p>
              <button
                onClick={() => void loadFlashcards()}
                className="rounded-xl border border-violet-200 bg-white px-4 py-2.5 font-bold text-violet-700 transition hover:bg-violet-50"
              >
                ↻ Refresh cards
              </button>
            </div>
          </div>
        </main>
      </div>

      {viewCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setViewCard(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="view-card-title"
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                  Flashcard details
                </p>
                <h2
                  id="view-card-title"
                  className="mt-2 text-2xl font-black text-slate-900"
                >
                  View Flashcard
                </h2>
              </div>
              <button
                onClick={() => setViewCard(null)}
                aria-label="Close view"
                className="rounded-xl px-3 py-2 text-xl text-slate-500 hover:bg-violet-50 hover:text-violet-700"
              >
                ×
              </button>
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-600">
              Question
            </p>
            <div className="whitespace-pre-wrap break-words rounded-xl bg-violet-50 p-4 leading-7 text-slate-800">
              {viewCard.question}
            </div>

            <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-violet-600">
              Answer
            </p>
            <div className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 leading-7 text-slate-700">
              {viewCard.answer}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                onClick={() => setViewCard(null)}
                className="rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => startEditing(viewCard)}
                className="rounded-xl bg-violet-600 px-5 py-3 font-bold text-white hover:bg-violet-700"
              >
                Edit card
              </button>
            </div>
          </section>
        </div>
      )}

      {editingCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => !saving && setEditingCard(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-card-title"
            className="my-6 w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                  Update your content
                </p>
                <h2
                  id="edit-card-title"
                  className="mt-2 text-2xl font-black text-slate-900"
                >
                  Edit Flashcard
                </h2>
              </div>
              <button
                disabled={saving}
                onClick={() => setEditingCard(null)}
                aria-label="Close editor"
                className="rounded-xl px-3 py-2 text-xl text-slate-500 hover:bg-violet-50 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void saveEdit();
              }}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="edit-question"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Question
                </label>
                <textarea
                  id="edit-question"
                  required
                  rows={3}
                  value={editValues.question}
                  onChange={(event) =>
                    setEditValues((current) => ({
                      ...current,
                      question: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-answer"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Answer
                </label>
                <textarea
                  id="edit-answer"
                  required
                  rows={4}
                  value={editValues.answer}
                  onChange={(event) =>
                    setEditValues((current) => ({
                      ...current,
                      answer: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-category"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Category
                </label>
                <select
                  id="edit-category"
                  value={editValues.category}
                  onChange={(event) =>
                    setEditValues((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                >
                  <option value="concept">Concept</option>
                  <option value="definition">Definition</option>
                  <option value="formula">Formula</option>
                </select>
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-red-600">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditingCard(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-violet-600 px-6 py-3 font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

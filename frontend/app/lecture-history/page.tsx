"use client";

import Image from "next/image";
import Link from "next/link";

export default function LectureHistoryPage() {
  return (
    <main className="min-h-screen bg-[#f8f7ff] p-4 text-slate-800 sm:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Audio Flash Header */}
        <header className="mb-8 flex items-center justify-between rounded-2xl border border-violet-100 bg-white px-5 py-4 shadow-sm">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <Image
              src="/logo.svg"
              alt="Audio Flash logo"
              width={48}
              height={48}
              priority
              className="h-12 w-12 object-contain"
            />

            <div>
              <p className="text-xl font-extrabold tracking-tight text-slate-900">
                Audio<span className="text-violet-600">Flash</span>
              </p>
              <p className="text-xs text-slate-500">
                Learn smarter
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
          >
            Dashboard
          </Link>
        </header>

        {/* Lecture History Content */}
        <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Lecture History
          </h1>

          <p className="mt-3 leading-7 text-slate-600">
            View and manage your saved lecture records.
          </p>

          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            Back to Dashboard
          </Link>
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-sm text-slate-500">
          Made for better learning with{" "}
          <span className="font-bold text-violet-700">
            Audio Flash
          </span>
        </footer>
      </div>
    </main>
  );
}
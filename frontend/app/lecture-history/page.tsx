
"use client";

import Link from "next/link";

export default function LectureHistoryPage() {
  return (
    <main className="min-h-screen bg-purple-50 p-8">
      <div className="mx-auto max-w-5xl rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-purple-800">
          Audio Flash — Lecture History
        </h1>

        <p className="mt-3 text-gray-600">
          View and manage your saved lecture records.
        </p>

        <Link
          href="/dashboard"
          className="mt-6 inline-block rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}

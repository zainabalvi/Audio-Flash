"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
         `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          typeof data.detail === "string"
            ? data.detail
            : "Registration failed. Please check your information."
        );
        return;
      }

      router.push("/login?registered=1");
    } catch {
      setMessage("Cannot connect to the server. Please check FastAPI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative grid min-h-screen w-full grid-cols-1 overflow-hidden bg-white text-slate-800 md:grid-cols-[0.92fr_1.08fr]">
      {/* Left blue-purple welcome panel */}
      <section className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-8 text-white sm:p-10 md:min-h-screen md:p-10 lg:p-12">
        {/* Decorative shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[35px] border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-xl">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-3 text-xl font-bold tracking-wide text-white"
          >
            {/* Audio Flash project logo */}
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white p-1.5 shadow-lg">
              <Image
                src="/logo.svg"
                alt="Audio Flash Logo"
                width={56}
                height={56}
                priority
                className="h-full w-full object-contain"
              />
            </span>

            <span>
              <span className="block">Audio Flash</span>
              <span className="block text-xs font-normal text-violet-100">
                Learn smarter, remember longer
              </span>
            </span>
          </Link>

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-violet-100">
            Start your journey
          </p>

          <h1 className="max-w-lg text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Your next chapter starts here.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-violet-100 sm:text-lg">
            Create your free account and turn lecture recordings into
            organized, interactive study flashcards. Make every study session
            more productive with Audio Flash.
          </p>

          <div className="mt-9 space-y-5">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg">
                📚
              </span>
              <div>
                <h2 className="font-semibold">One place for your studies</h2>
                <p className="mt-1 text-sm leading-6 text-violet-100">
                  Keep your learning materials organized.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg">
                ✨
              </span>
              <div>
                <h2 className="font-semibold">Create flashcards faster</h2>
                <p className="mt-1 text-sm leading-6 text-violet-100">
                  Turn lecture content into questions and answers.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg">
                🎯
              </span>
              <div>
                <h2 className="font-semibold">Learn at your own pace</h2>
                <p className="mt-1 text-sm leading-6 text-violet-100">
                  Review concepts and prepare for exams.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-12 text-sm text-violet-200">
            Study smarter. Build confidence. Achieve more.
          </p>
        </div>
      </section>

      {/* Right white registration panel */}
      <section className="flex flex-col justify-center bg-white p-7 sm:p-10 md:min-h-screen md:p-12 lg:p-16">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="mb-7 inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-violet-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="m15 18-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to home
          </Link>

          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <circle
                cx="9"
                cy="8"
                r="4"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M2.5 20c.5-4 2.8-6 6.5-6 2.2 0 3.8.8 4.9 2.2M17 8v6m-3-3h6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-600">
            Get started today
          </p>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Create your account
          </h2>

          <p className="mt-3 text-base leading-7 text-slate-500">
            Join Audio Flash and make your study sessions more productive.
          </p>

          <form onSubmit={handleRegister} className="mt-7 space-y-5">
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                required
                minLength={3}
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Choose a username"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Use at least 8 characters for your password.
              </p>
            </div>

            {/* Error message */}
            {message && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              >
                {message}
              </div>
            )}

            {/* Register button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-violet-200/70 transition hover:-translate-y-0.5 hover:from-violet-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Creating account..." : "Create my account"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-violet-600 transition hover:text-violet-800"
            >
              Sign in
            </Link>
          </p>

          <div className="mt-10 border-t border-slate-100 pt-6 text-center">
            <Link
              href="/"
              className="text-sm font-medium text-slate-500 transition hover:text-violet-600"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
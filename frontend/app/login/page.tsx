
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);

      const response = await fetch(
         `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData.toString(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.detail || "Login failed. Please check your username and password."
        );
        return;
      }

      if (!data.access_token) {
        setMessage("Login failed because the server did not return a token.");
        return;
      }

      localStorage.setItem("audio_flash_token", data.access_token);

      const next = searchParams.get("next");
      const safeNext =
        next && next.startsWith("/") && !next.startsWith("//")
          ? next
          : "/dashboard";
      router.push(safeNext);
    } catch {
      setMessage(
        "Unable to connect to the server. Please make sure the Audio Flash backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative grid min-h-screen w-full grid-cols-1 overflow-hidden bg-white md:grid-cols-[0.92fr_1.08fr]">
      {/* Blue-purple welcome panel */}
      <section className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-8 text-white sm:p-10 md:min-h-screen md:p-10 lg:p-12">
        {/* Decorative background circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-xl">
          
<Link
  href="/"
  className="mb-12 inline-flex items-center gap-3 text-xl font-bold tracking-wide text-white"
>
  <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-white/30">
    <Image
      src="/logo.svg"
      alt="Audio Flash Logo"
      width={56}
      height={56}
      priority
      className="h-full w-full object-contain"
    />
  </span>

  <span>Audio Flash</span>
</Link>


          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-violet-100">
            Learn smarter
          </p>

          <h1 className="max-w-lg text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Welcome back to your learning space.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-violet-100 sm:text-lg">
            Turn your lectures into interactive flashcards and make every study
            session count. Review concepts, practise active recall, and prepare
            for exams with Audio Flash.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg">
                🎧
              </span>
              <div>
                <h2 className="font-semibold">Learn from your lectures</h2>
                <p className="mt-1 text-sm leading-6 text-violet-100">
                  Upload audio or use a transcript to create study material.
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
                  Generate question-and-answer cards to support active recall.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lg">
                📚
              </span>
              <div>
                <h2 className="font-semibold">Keep your study organised</h2>
                <p className="mt-1 text-sm leading-6 text-violet-100">
                  Return to your flashcards whenever you need to revise.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-12 text-sm text-violet-200">
            Your learning journey continues here.
          </p>
        </div>
      </section>

      {/* White login panel — slightly wider */}
      <section className="flex flex-col justify-center bg-white p-7 sm:p-10 md:min-h-screen md:p-12 lg:p-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-600">
              Your study space
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Sign in
            </h2>

            <p className="mt-3 text-base leading-7 text-gray-500">
              Welcome back! Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>
              </div>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
              />
            </div>

            {message && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-violet-200/70 transition hover:-translate-y-0.5 hover:from-violet-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Signing in..." : "Sign in to Audio Flash"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-violet-600 transition hover:text-violet-800"
            >
              Create an account
            </Link>
          </p>

          <div className="mt-10 border-t border-gray-100 pt-6 text-center">
            <Link
              href="/"
              className="text-sm font-medium text-gray-500 transition hover:text-violet-600"
            >
              ← Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm font-medium text-violet-600">
            Loading login page...
          </p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

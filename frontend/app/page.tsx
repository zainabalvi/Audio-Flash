
import Image from "next/image";
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Lecture Audio to Text",
    description:
      "Turn your lecture recordings into readable text and make your study material easier to review.",
    icon: "🎧",
  },
  {
    number: "02",
    title: "AI Flashcard Generator",
    description:
      "Transform important concepts, definitions, and key points into useful question-and-answer cards.",
    icon: "✨",
  },
  {
    number: "03",
    title: "Active Recall Learning",
    description:
      "Strengthen your understanding by retrieving information from memory instead of only rereading notes.",
    icon: "🧠",
  },
  {
    number: "04",
    title: "Editable Study Cards",
    description:
      "Review your generated flashcards and keep your study material organized in one place.",
    icon: "📚",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload Your Lecture",
    description:
      "Upload a supported audio recording or paste your lecture transcript into Audio Flash.",
  },
  {
    number: "02",
    title: "Generate Flashcards",
    description:
      "Let AI identify important concepts and turn them into questions with helpful answers.",
  },
  {
    number: "03",
    title: "Review and Learn",
    description:
      "Open your dashboard to review your flashcards and prepare for your next exam.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f8f6ff] text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-violet-100/80 bg-[#f8f6ff]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.svg"
              alt="Audio Flash Logo"
              width={42}
              height={42}
              priority
              className="h-10 w-10 object-contain"
            />
            <span className="text-xl font-bold tracking-tight">
              Audio <span className="text-violet-600">Flash</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a className="transition hover:text-violet-600" href="#features">
              Features
            </a>
            <a
              className="transition hover:text-violet-600"
              href="#how-it-works"
            >
              How it works
            </a>
            <a className="transition hover:text-violet-600" href="#about">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm font-semibold text-slate-700 transition hover:text-violet-600 sm:inline-flex"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-[#f8f6ff]">
        <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-violet-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-purple-100/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-violet-700">
              <span className="h-2 w-2 rounded-full bg-violet-600" />
              Your smarter way to study
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Turn Your Lectures Into{" "}
              <span className="text-violet-600">Smart Flashcards.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Spend less time preparing study notes. Upload your lecture audio
              or paste a transcript and let AI help you create interactive,
              editable flashcards for smarter revision.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:bg-violet-700"
              >
                Start Learning Free <span>→</span>
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-xl border border-violet-100 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50"
              >
                See How It Works
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <span className="text-violet-600">✓</span>
                Audio transcription
              </span>
              <span className="flex items-center gap-2">
                <span className="text-violet-600">✓</span>
                AI-powered cards
              </span>
              <span className="flex items-center gap-2">
                <span className="text-violet-600">✓</span>
                Editable content
              </span>
            </div>

            {/* PTUT and ASTC logos */}
            <div className="mt-10 border-t border-violet-100 pt-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
                Developed at
              </p>

              <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                <div className="flex items-center gap-3">
                  <Image
                    src="/ptut-logo.png"
                    alt="Punjab Tianjin University of Technology logo"
                    width={54}
                    height={54}
                    className="h-12 w-12 object-contain"
                  />
                  <span className="max-w-36 text-sm font-semibold leading-5 text-slate-700">
                    Punjab Tianjin University of Technology
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Image
                    src="/astc-logo.png"
                    alt="ASTC logo"
                    width={54}
                    height={54}
                    className="h-12 w-12 object-contain"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-800">ASTC</p>
                    <p className="text-xs text-slate-500">
                      Built for university students
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sample study dashboard */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-3 -top-3 h-24 w-24 rounded-3xl bg-violet-200/70" />
            <div className="absolute -bottom-4 -left-4 h-28 w-28 rounded-full bg-purple-200/60" />

            <div className="relative rounded-3xl border border-violet-100 bg-white p-4 shadow-2xl shadow-violet-200/30 sm:p-6">
              <div className="flex items-center justify-between border-b border-violet-50 pb-5">
                <div className="flex items-center gap-3">
                  <Image
                    src="/logo.svg"
                    alt="Audio Flash Logo"
                    width={36}
                    height={36}
                    className="h-9 w-9 object-contain"
                  />
                  <div>
                    <p className="font-bold text-slate-900">
                      Your study space
                    </p>
                    <p className="text-xs text-slate-500">Study dashboard</p>
                  </div>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                  AI powered
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 py-5">
                <div className="rounded-2xl bg-violet-50 p-4">
                  <p className="text-sm text-slate-600">Lecture content</p>
                  <p className="mt-2 text-xl font-bold text-slate-900">
                    Audio to text
                  </p>
                  <p className="mt-1 text-xs text-violet-700">AI workflow</p>
                </div>
                <div className="rounded-2xl bg-purple-50 p-4">
                  <p className="text-sm text-slate-600">Study material</p>
                  <p className="mt-2 text-xl font-bold text-slate-900">
                    Ready for revision
                  </p>
                  <p className="mt-1 text-xs text-purple-700">
                    Organized cards
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-violet-100 bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-violet-600">
                      Sample flashcard
                    </p>
                    <p className="mt-1 text-sm text-slate-500">01 / 10</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl">
                    📚
                  </div>
                </div>

                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  What is active recall?
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A learning technique that involves retrieving information
                  from memory instead of simply rereading notes.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                    Definition
                  </span>
                  <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                    Active learning
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#faf9ff] px-4 py-4">
                <div>
                  <p className="font-semibold text-slate-800">
                    Less preparation. More learning.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Turn lecture material into a revision resource.
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-xl text-white">
                  ✓
                </div>
              </div>
            </div>

            <div className="absolute -right-2 top-1/2 hidden -translate-y-1/2 rounded-2xl border border-violet-100 bg-white px-4 py-3 shadow-lg sm:block lg:-right-8">
              <p className="text-xs text-slate-500">Your study session</p>
              <p className="mt-1 font-bold text-slate-900">
                Ready to review
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-24 bg-[#f2effc] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
              Powerful features
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Everything you need to study smarter.
            </h2>
            <p className="mt-5 leading-7 text-slate-600">
              A simpler, more organized way to transform your lecture content
              into useful study material.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="group rounded-2xl border border-violet-100 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-200/30"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-2xl transition group-hover:bg-violet-100">
                    {feature.icon}
                  </div>
                  <span className="text-sm font-bold text-slate-300">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-[#f8f6ff] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
              Simple process
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Three steps to better revision
            </h2>
            <p className="mt-5 leading-7 text-slate-600">
              Go from lecture content to a more structured revision routine
              with just a few steps.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.number}
                className="relative rounded-2xl border border-violet-100 bg-white p-7 shadow-sm shadow-violet-100/40"
              >
                {index < steps.length - 1 && (
                  <div className="absolute right-0 top-12 hidden h-px w-6 translate-x-full bg-violet-200 md:block" />
                )}
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-sm font-bold text-white shadow-md shadow-violet-200">
                  {step.number}
                </span>
                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-3 leading-7 text-slate-600">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="scroll-mt-24 bg-[#f2effc] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-10 rounded-3xl border border-violet-100 bg-white p-7 shadow-sm shadow-violet-100/40 sm:p-10 lg:grid-cols-2 lg:p-14">
            <div>
              <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
                Learn with Audio Flash
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Make every lecture count.
              </h2>
            </div>
            <div>
              <p className="leading-8 text-slate-600">
                Turn lecture audio and transcripts into organized, editable
                flashcards. Spend less time preparing study material and more
                time understanding what you learn.
              </p>
              <Link
                href="/register"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                Create Your Account <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-violet-100 bg-[#f8f6ff]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link href="/" className="inline-flex items-center gap-3">
                <Image
                  src="/logo.svg"
                  alt="Audio Flash Logo"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
                <span className="text-lg font-bold text-slate-900">
                  Audio <span className="text-violet-600">Flash</span>
                </span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-7 text-slate-600">
                Transform lecture audio into AI-powered study flashcards and
                make revision more effective.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900">Explore</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li>
                  <a className="hover:text-violet-600" href="#features">
                    Features
                  </a>
                </li>
                <li>
                  <a className="hover:text-violet-600" href="#how-it-works">
                    How it works
                  </a>
                </li>
                <li>
                  <a className="hover:text-violet-600" href="#about">
                    About Audio Flash
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-slate-900">Your Account</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li>
                  <Link className="hover:text-violet-600" href="/login">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-violet-600" href="/register">
                    Register
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-violet-600" href="/dashboard">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-violet-600" href="/profile">
                    My Profile
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-slate-900">Our Purpose</h3>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Helping university students organize their learning, practise
                active recall, and prepare for exams more efficiently.
              </p>

              {/* PTUT and ASTC logos in footer */}
              <div className="mt-4 flex items-center gap-4">
                <Image
                  src="/ptut-logo.png"
                  alt="Punjab Tianjin University of Technology logo"
                  width={48}
                  height={48}
                  className="h-10 w-10 object-contain"
                />
                <Image
                  src="/astc-logo.png"
                  alt="ASTC logo"
                  width={48}
                  height={48}
                  className="h-10 w-10 object-contain"
                />
                <span className="text-xs text-slate-500">
                  University learning project
                </span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-violet-100 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Audio Flash. All rights reserved.</p>
            <p>Built for university students.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}

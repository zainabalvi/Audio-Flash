
import Link from "next/link";
import Image from "next/image";

type IconName =
  | "headphones"
  | "sparkles"
  | "brain"
  | "book"
  | "upload"
  | "wand"
  | "check"
  | "arrow"
  | "graduation"
  | "layers"
  | "clock"
  | "shield"
  | "play"
  | "lightbulb";

function Icon({
  name,
  size = 24,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "headphones":
      return (
        <svg {...common}>
          <path d="M3 14v-3a9 9 0 0 1 18 0v3" />
          <path d="M5 14h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3v-2a2 2 0 0 1 2-2Z" />
          <path d="M19 14h-2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a3 3 0 0 0 3-3v-2a2 2 0 0 0-2-2Z" />
        </svg>
      );
    case "sparkles":
      return (
        <svg {...common}>
          <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" />
          <path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" />
          <path d="m5 2 .8 2.2L8 5l-2.2.8L5 8l-.8-2.2L2 5l2.2-.8L5 2Z" />
        </svg>
      );
    case "brain":
      return (
        <svg {...common}>
          <path d="M12 18V5a3 3 0 0 0-5.8-1A4 4 0 0 0 3 10a4 4 0 0 0 2 7.5A4 4 0 0 0 12 18Z" />
          <path d="M12 18V5a3 3 0 0 1 5.8-1A4 4 0 0 1 21 10a4 4 0 0 1-2 7.5A4 4 0 0 1 12 18Z" />
          <path d="M7 8a3 3 0 0 0 2 3M17 8a3 3 0 0 1-2 3M8 16h.01M16 16h.01" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M12 7v14" />
          <path d="M3 18V5a2 2 0 0 1 2-2h2a5 5 0 0 1 5 4 5 5 0 0 1 5-4h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-3a4 4 0 0 0-4 2 4 4 0 0 0-4-2H5a2 2 0 0 1-2-2Z" />
        </svg>
      );
    case "upload":
      return (
        <svg {...common}>
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M20 16.5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5v-3" />
        </svg>
      );
    case "wand":
      return (
        <svg {...common}>
          <path d="m15 4 1-2M20 9l2-1M19 3l.5 2.5L22 6M3 21l12-12" />
          <path d="m7 3 .7 2.3L10 6l-2.3.7L7 9l-.7-2.3L4 6l2.3-.7L7 3Z" />
          <path d="m17 14 .7 2.3L20 17l-2.3.7L17 20l-.7-2.3L14 17l2.3-.7L17 14Z" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "graduation":
      return (
        <svg {...common}>
          <path d="m2 10 10-5 10 5-10 5-10-5Z" />
          <path d="M6 12v5c3.5 3 8.5 3 12 0v-5M22 10v6" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "play":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m10 8 6 4-6 4V8Z" />
        </svg>
      );
    case "lightbulb":
      return (
        <svg {...common}>
          <path d="M9 18h6M10 22h4M8.5 14.5A7 7 0 1 1 15.5 14.5c-.9.7-1.5 1.7-1.5 2.5h-4c0-.8-.6-1.8-1.5-2.5Z" />
        </svg>
      );
    default:
      return null;
  }
}

const features: {
  icon: IconName;
  title: string;
  description: string;
  number: string;
}[] = [
  {
    icon: "headphones",
    title: "Lecture Audio to Text",
    description:
      "Turn your lecture recordings into readable text and make your study material easier to review.",
    number: "01",
  },
  {
    icon: "sparkles",
    title: "AI Flashcard Generator",
    description:
      "Transform important concepts, definitions, and key points into useful question-and-answer cards.",
    number: "02",
  },
  {
    icon: "brain",
    title: "Active Recall Learning",
    description:
      "Strengthen your understanding by retrieving information from memory instead of only rereading notes.",
    number: "03",
  },
  {
    icon: "book",
    title: "Editable Study Cards",
    description:
      "Review your generated flashcards and keep your study material organized in one place.",
    number: "04",
  },
];

const steps: {
  number: string;
  icon: IconName;
  title: string;
  description: string;
}[] = [
  {
    number: "01",
    icon: "upload",
    title: "Upload Your Lecture",
    description:
      "Upload a supported audio recording or paste your lecture transcript into Audio Flash.",
  },
  {
    number: "02",
    icon: "wand",
    title: "Generate Flashcards",
    description:
      "Let AI identify important concepts and turn them into questions with helpful answers.",
  },
  {
    number: "03",
    icon: "brain",
    title: "Review and Learn",
    description:
      "Open your dashboard to review your flashcards and prepare for your next exam.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfaff] text-[#201b3a]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-violet-100/80 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-lg shadow-violet-200">
              <Image
                src="/logo.svg"
                alt="Audio Flash Logo"
                width={44}
                height={44}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              Audio <span className="text-violet-600">Flash</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-violet-700">
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition hover:text-violet-700"
            >
              How it works
            </a>
            <a href="#about" className="transition hover:text-violet-700">
              About
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700 sm:inline-flex"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700 sm:px-5"
            >
              Get Started
              <Icon name="arrow" size={17} />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative isolate">
        <div className="pointer-events-none absolute -left-32 top-12 -z-10 h-80 w-80 rounded-full bg-violet-200/50 blur-[100px]" />
        <div className="pointer-events-none absolute -right-32 top-32 -z-10 h-96 w-96 rounded-full bg-cyan-100/70 blur-[110px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm">
              <Icon name="sparkles" size={17} />
              Your smarter way to study
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.13] tracking-tight sm:text-5xl lg:text-6xl">
              Turn Your Lectures Into{" "}
              <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
                Smart Flashcards.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Spend less time preparing study notes. Upload your lecture audio
              or paste a transcript and let AI help you create interactive,
              editable flashcards for smarter revision.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-200 sm:px-7"
              >
                Start Learning Free
                <Icon
                  name="arrow"
                  size={19}
                  className="transition group-hover:translate-x-1"
                />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-6 py-4 font-semibold text-violet-800 transition hover:border-violet-300 hover:bg-violet-50 sm:px-7"
              >
                <Icon name="play" size={19} />
                See How It Works
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-600">
              {[
                "Audio transcription",
                "AI-powered cards",
                "Editable content",
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Icon name="check" size={13} />
                  </span>
                  {item}
                </span>
              ))}
            </div>

            {/* University logos */}
            <div className="mt-9 border-t border-violet-100 pt-6">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Developed at
              </p>

              <div className="flex flex-wrap items-center gap-4">
                {/* PTUT Logo */}
                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
                  <Image
                    src="/logos/logo_ptut.jpeg"
                    alt="Punjab Tianjin University of Technology logo"
                    width={64}
                    height={64}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* ASTC Logo */}
                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
                  <Image
                    src="/logos/logo_astc.jpeg"
                    alt="ASTC logo"
                    width={64}
                    height={64}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* University Information */}
                <div className="max-w-[190px]">
                  <p className="text-sm font-bold leading-5 text-slate-700">
                    Punjab Tianjin University of Technology
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    ASTC · Built for university students
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive-looking product preview */}
          <div className="relative mx-auto w-full max-w-[530px]">
            <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-violet-300/50 via-indigo-200/40 to-cyan-200/60 blur-2xl" />

            <div className="overflow-hidden rounded-[2rem] border border-white bg-white p-4 shadow-2xl shadow-indigo-200/60 sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                    <Icon name="layers" size={23} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Your study space
                    </p>
                    <h2 className="mt-1 text-lg font-extrabold">
                      Study dashboard
                    </h2>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  AI powered
                </span>
              </div>

              {/* Audio panel */}
              <div className="mt-5 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 p-5 text-white shadow-lg shadow-violet-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                      <Icon name="headphones" size={24} />
                    </div>
                    <div>
                      <p className="font-bold">Lecture content</p>
                      <p className="mt-1 text-xs text-violet-100">
                        Ready for revision
                      </p>
                    </div>
                  </div>
                  <Icon name="sparkles" size={23} className="text-violet-200" />
                </div>

                <div className="mt-6 flex h-14 items-center justify-between gap-[3px]">
                  {[
                    20, 32, 25, 42, 30, 48, 26, 38, 50, 32, 22, 42, 29, 46,
                    24, 35, 18, 40, 28, 34, 20, 44, 26, 36, 22, 30, 42, 25,
                    34, 18, 28, 38,
                  ].map((height, index) => (
                    <span
                      key={index}
                      className="flex-1 rounded-full bg-white/80"
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-violet-100">
                  <span>Audio to text</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    AI workflow
                  </span>
                </div>
              </div>

              {/* Flashcard sample */}
              <div className="mt-5 rounded-2xl border border-violet-100 bg-[#fcfbff] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700">
                    <Icon name="book" size={14} />
                    Sample flashcard
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    01 / 10
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-extrabold tracking-tight text-[#272044] sm:text-2xl">
                  What is active recall?
                </h3>

                <div className="my-4 h-px bg-violet-100" />

                <p className="text-sm leading-7 text-slate-600">
                  A learning technique that involves retrieving information
                  from memory instead of simply rereading notes.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    Definition
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Icon name="brain" size={15} />
                    Active learning
                  </span>
                </div>
              </div>

              {/* Bottom benefit */}
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-cyan-100 bg-cyan-50/70 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-cyan-700 shadow-sm">
                  <Icon name="lightbulb" size={22} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Less preparation. More learning.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Turn lecture material into a revision resource.
                  </p>
                </div>
                <Icon
                  name="check"
                  size={20}
                  className="ml-auto shrink-0 text-emerald-600"
                />
              </div>
            </div>

            {/* Decorative floating label */}
            <div className="absolute -right-2 top-24 hidden items-center gap-2 rounded-2xl border border-violet-100 bg-white px-4 py-3 shadow-xl shadow-violet-100 sm:flex lg:-right-8">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Icon name="check" size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Ready to review
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Your study session
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-violet-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-violet-700">
              <Icon name="sparkles" size={15} />
              Powerful features
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everything you need to{" "}
              <span className="text-violet-600">study smarter.</span>
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              A simpler, more organized way to transform your lecture content
              into useful study material.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-slate-100 bg-[#fcfbff] p-6 transition duration-300 hover:-translate-y-1.5 hover:border-violet-200 hover:bg-white hover:shadow-xl hover:shadow-violet-100/70"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 transition group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white">
                    <Icon name={feature.icon} size={27} />
                  </div>
                  <span className="text-sm font-extrabold text-violet-200 transition group-hover:text-violet-400">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-bold tracking-tight text-[#272044]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
                <div className="mt-5 h-1 w-10 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all group-hover:w-16" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative overflow-hidden">
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-violet-100/80 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-indigo-700">
              <Icon name="clock" size={15} />
              Simple process
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Three steps to better revision
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Go from lecture content to a more structured revision routine
              with just a few steps.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="relative rounded-3xl border border-violet-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-100/70 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
                    <Icon name={step.icon} size={27} />
                  </div>
                  <span className="text-4xl font-black tracking-tight text-violet-100">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-7 text-xl font-extrabold text-[#272044]">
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

      {/* About / CTA */}
      <section id="about" className="px-5 pb-20 sm:px-8 lg:px-10 lg:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#33206d] via-violet-700 to-indigo-700 px-6 py-14 text-center text-white shadow-2xl shadow-violet-200 sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -right-12 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-fuchsia-400/20 blur-[80px]" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur">
              <Icon name="graduation" size={32} />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-violet-200">
              Learn with Audio Flash
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Make every lecture count.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-violet-100 sm:text-lg">
              Turn lecture audio and transcripts into organized, editable
              flashcards. Spend less time preparing study material and more
              time understanding what you learn.
            </p>
            <Link
              href="/register"
              className="group mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-violet-800 shadow-lg transition hover:-translate-y-1 hover:bg-violet-50"
            >
              Create Your Account
              <Icon
                name="arrow"
                size={19}
                className="transition group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-violet-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
                <Icon name="headphones" size={22} />
              </div>
              <span className="text-lg font-extrabold">
                Audio <span className="text-violet-600">Flash</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-7 text-slate-600">
              Transform lecture audio into AI-powered study flashcards and
              make revision more effective.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-[#272044]">Explore</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">
              <a href="#features" className="transition hover:text-violet-700">
                Features
              </a>
              <a
                href="#how-it-works"
                className="transition hover:text-violet-700"
              >
                How it works
              </a>
              <a href="#about" className="transition hover:text-violet-700">
                About Audio Flash
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-[#272044]">Your Account</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">
              <Link href="/login" className="transition hover:text-violet-700">
                Log in
              </Link>
              <Link
                href="/register"
                className="transition hover:text-violet-700"
              >
                Register
              </Link>
              <Link
                href="/dashboard"
                className="transition hover:text-violet-700"
              >
                Dashboard
              </Link>
              <Link
                href="/profile"
                className="transition hover:text-violet-700"
              >
                My Profile
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-[#272044]">Our Purpose</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Helping university students organize their learning, practise
              active recall, and prepare for exams more efficiently.
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Image
                src="/logos/logo_ptut.jpeg"
                alt="PTUT logo"
                width={44}
                height={44}
                className="h-11 w-11 rounded-xl border border-slate-100 bg-white p-1 object-contain"
              />
              <Image
                src="/logos/logo_astc.jpeg"
                alt="ASTC logo"
                width={44}
                height={44}
                className="h-11 w-11 rounded-xl border border-slate-100 bg-white p-1 object-contain"
              />
              <span className="text-xs leading-5 text-slate-500">
                University learning project
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-violet-100 px-5 py-6 text-center text-xs leading-6 text-slate-500 sm:text-sm">
          <p>
            © {new Date().getFullYear()} Audio Flash. All rights reserved.
          </p>
          <p className="mt-1">
            Review AI-generated flashcards to verify their accuracy.
          </p>
        </div>
      </footer>
    </main>
  );
}

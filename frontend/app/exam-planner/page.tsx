
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Subject = {
  id: number;
  name: string;
  examDate: string;
  difficulty: "Easy" | "Medium" | "Hard";
  preparation: "Not started" | "In progress" | "Almost ready";
};

type StudyTask = {
  id: string;
  date: string;
  subject: string;
  hours: number;
  title: string;
  done: boolean;
};

const STORAGE_KEY = "audio_flash_exam_planner";

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function addDays(dateString: string, days: number) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);
  return localDate(date);
}

function formatDate(dateString: string) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(
    undefined,
    {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
}

export default function ExamPlannerPage() {
  const today = localDate(new Date());

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [name, setName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [difficulty, setDifficulty] =
    useState<Subject["difficulty"]>("Medium");
  const [preparation, setPreparation] =
    useState<Subject["preparation"]>("Not started");
  const [dailyHours, setDailyHours] = useState(3);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [generated, setGenerated] = useState(false);
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Load saved planner data before saving any changes.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const data = JSON.parse(saved);

          setSubjects(data.subjects ?? []);
          setTasks(data.tasks ?? []);
          setDailyHours(data.dailyHours ?? 3);
          setGenerated(data.generated ?? false);
        }
      } catch {
        setMessage("Could not load the saved planner.");
      } finally {
        setLoaded(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Save changes only after the initial load is complete.
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          subjects,
          tasks,
          dailyHours,
          generated,
        })
      );
    } catch {
      const timer = window.setTimeout(() => {
        setMessage("Could not save your planner in this browser.");
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [subjects, tasks, dailyHours, generated, loaded]);

  function addSubject() {
    setMessage("");

    if (!name.trim()) {
      setMessage("Please enter a subject name.");
      return;
    }

    if (!examDate || examDate < today) {
      setMessage("Choose today or a future exam date.");
      return;
    }

    if (
      subjects.some(
        (subject) =>
          subject.name.toLowerCase() === name.trim().toLowerCase()
      )
    ) {
      setMessage("This subject has already been added.");
      return;
    }

    setSubjects((previous) => [
      ...previous,
      {
        id: Date.now(),
        name: name.trim(),
        examDate,
        difficulty,
        preparation,
      },
    ]);

    setName("");
    setExamDate("");
    setDifficulty("Medium");
    setPreparation("Not started");
    setTasks([]);
    setGenerated(false);
  }

  function removeSubject(id: number) {
    setSubjects((previous) =>
      previous.filter((subject) => subject.id !== id)
    );
    setTasks([]);
    setGenerated(false);
    setMessage("");
  }

  function generatePlan() {
    setMessage("");

    if (subjects.length === 0) {
      setMessage("Add at least one subject first.");
      return;
    }

    const futureSubjects = subjects.filter(
      (subject) => subject.examDate >= today
    );

    if (futureSubjects.length === 0) {
      setMessage("Please add a subject with a future exam date.");
      return;
    }

    const latestExam = futureSubjects
      .map((subject) => subject.examDate)
      .sort()
      .slice(-1)[0];

    const difficultyWeight = {
      Easy: 1,
      Medium: 1.5,
      Hard: 2.2,
    };

    const preparationWeight = {
      "Not started": 2,
      "In progress": 1.5,
      "Almost ready": 1,
    };

    const newTasks: StudyTask[] = [];

    for (
      let day = today;
      day <= latestExam;
      day = addDays(day, 1)
    ) {
      const availableSubjects = futureSubjects.filter(
        (subject) => subject.examDate >= day
      );

      if (availableSubjects.length === 0) continue;

      // Each study slot represents 30 minutes.
      const slots = dailyHours * 2;
      const allocations = new Map<number, number>();

      for (let slot = 0; slot < slots; slot++) {
        const candidates = [...availableSubjects];

        candidates.sort((a, b) => {
          const daysA = Math.max(
            0,
            (new Date(`${a.examDate}T12:00:00`).getTime() -
              new Date(`${day}T12:00:00`).getTime()) /
              86400000
          );

          const daysB = Math.max(
            0,
            (new Date(`${b.examDate}T12:00:00`).getTime() -
              new Date(`${day}T12:00:00`).getTime()) /
              86400000
          );

          const score = (subject: Subject, days: number) =>
            (difficultyWeight[subject.difficulty] *
              preparationWeight[subject.preparation] *
              (1 + 3 / (days + 1))) /
            (1 + (allocations.get(subject.id) ?? 0));

          return score(b, daysB) - score(a, daysA);
        });

        const chosen = candidates[0];

        allocations.set(
          chosen.id,
          (allocations.get(chosen.id) ?? 0) + 0.5
        );
      }

      for (const subject of availableSubjects) {
        const hours = allocations.get(subject.id) ?? 0;

        if (hours === 0) continue;

        const daysLeft = Math.round(
          (new Date(`${subject.examDate}T12:00:00`).getTime() -
            new Date(`${day}T12:00:00`).getTime()) /
            86400000
        );

        let title = "Revise key concepts and notes";

        if (daysLeft === 0) {
          title = "Final revision and quick recall";
        } else if (subject.preparation === "Not started") {
          title = "Learn important topics and make notes";
        } else if (subject.difficulty === "Hard") {
          title = "Practice difficult topics and solve questions";
        } else if (subject.preparation === "Almost ready") {
          title = "Practice questions and test your memory";
        }

        newTasks.push({
          id: `${day}-${subject.id}`,
          date: day,
          subject: subject.name,
          hours,
          title,
          done: false,
        });
      }
    }

    setTasks(newTasks);
    setGenerated(true);
    setMessage("Your revision plan is ready!");
  }

  function toggleTask(id: string) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, done: !task.done }
          : task
      )
    );
  }

  const completed = tasks.filter((task) => task.done).length;

  const totalHours = tasks.reduce(
    (sum, task) => sum + task.hours,
    0
  );

  const completedHours = tasks
    .filter((task) => task.done)
    .reduce((sum, task) => sum + task.hours, 0);

  const progress = Math.round(
    (completedHours / (totalHours || 1)) * 100
  );

  const groupedTasks = tasks.reduce<Record<string, StudyTask[]>>(
    (groups, task) => {
      (groups[task.date] ??= []).push(task);
      return groups;
    },
    {}
  );

  return (
    <main className="min-h-screen bg-[#f8f7ff] px-4 py-8 text-gray-800 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-7">

        {/* Back to Dashboard */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm transition hover:bg-violet-50"
        >
          ← Back to Dashboard
        </Link>

        {/* Page heading */}
        <header>
          <p className="text-sm font-semibold text-violet-600">
            AUDIO FLASH / STUDY TOOLS
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            AI Exam Preparation Planner
          </h1>

          <p className="mt-2 text-gray-600">
            Plan your revision, focus on difficult subjects, and
            prepare for your exams one day at a time.
          </p>
        </header>

        {message && (
          <div
            role="status"
            className="rounded-xl border border-violet-200 bg-white p-3 text-sm"
          >
            {message}
          </div>
        )}

        {/* Add subjects */}
        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold">
            1. Add your subjects
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter each subject and its exam date.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Subject name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Data Structures"
                className="mt-1 w-full rounded-lg border p-3 font-normal outline-none focus:border-violet-500"
              />
            </label>

            <label className="text-sm font-medium">
              Exam date
              <input
                type="date"
                min={today}
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="mt-1 w-full rounded-lg border p-3 font-normal outline-none focus:border-violet-500"
              />
            </label>

            <label className="text-sm font-medium">
              Subject difficulty
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(
                    e.target.value as Subject["difficulty"]
                  )
                }
                className="mt-1 w-full rounded-lg border bg-white p-3 font-normal"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </label>

            <label className="text-sm font-medium">
              Preparation level
              <select
                value={preparation}
                onChange={(e) =>
                  setPreparation(
                    e.target.value as Subject["preparation"]
                  )
                }
                className="mt-1 w-full rounded-lg border bg-white p-3 font-normal"
              >
                <option>Not started</option>
                <option>In progress</option>
                <option>Almost ready</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={addSubject}
            className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white hover:bg-violet-700"
          >
            + Add Subject
          </button>

          {subjects.length > 0 && (
            <div className="mt-6 space-y-3">
              {subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                >
                  <div>
                    <p className="font-semibold">
                      {subject.name}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Exam: {formatDate(subject.examDate)} ·{" "}
                      {subject.difficulty} · {subject.preparation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeSubject(subject.id)}
                    className="text-sm font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Daily study time */}
        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold">
            2. Set your daily study time
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            How many hours can you study each day?
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <input
              type="range"
              min="1"
              max="12"
              value={dailyHours}
              onChange={(e) =>
                setDailyHours(Number(e.target.value))
              }
              className="w-full accent-violet-600 sm:max-w-sm"
              aria-label="Daily study hours"
            />

            <span className="rounded-lg bg-violet-50 px-4 py-2 font-bold text-violet-700">
              {dailyHours} {dailyHours === 1 ? "hour" : "hours"} / day
            </span>
          </div>

          <button
            type="button"
            onClick={generatePlan}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-4 font-bold text-white shadow-sm hover:opacity-90"
          >
            Generate My Revision Plan
          </button>
        </section>

        {/* Generated revision timetable */}
        {generated && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold">
              3. Your revision timetable
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-gray-500">
                  Study sessions
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {tasks.length}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-gray-500">
                  Planned study time
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {totalHours}h
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <p className="text-sm text-gray-500">
                  Completed sessions
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {completed}/{tasks.length}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-5">
              <div className="flex justify-between text-sm">
                <span className="font-medium">
                  Overall progress
                </span>
                <span>{progress}%</span>
              </div>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {Object.entries(groupedTasks).map(
              ([date, dayTasks]) => (
                <div
                  key={date}
                  className="rounded-2xl border bg-white p-5"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">
                      {formatDate(date)}
                    </h3>

                    <span className="text-sm text-gray-500">
                      {dayTasks.reduce(
                        (sum, task) => sum + task.hours,
                        0
                      )}{" "}
                      hours
                    </span>
                  </div>

                  <div className="space-y-3">
                    {dayTasks.map((task) => (
                      <label
                        key={task.id}
                        className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
                          task.done
                            ? "bg-violet-50"
                            : "bg-white"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggleTask(task.id)}
                          className="mt-1 h-4 w-4 accent-violet-600"
                        />

                        <div className="flex-1">
                          <p
                            className={`font-semibold ${
                              task.done
                                ? "text-gray-400 line-through"
                                : ""
                            }`}
                          >
                            {task.subject}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            {task.title}
                          </p>

                          <p className="mt-2 text-xs font-semibold text-violet-700">
                            {task.hours} hours
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )
            )}

            <button
              type="button"
              onClick={generatePlan}
              className="rounded-xl border border-violet-200 bg-white px-5 py-3 font-semibold text-violet-700 hover:bg-violet-50"
            >
              Regenerate Plan
            </button>
          </section>
        )}

        <p className="pb-5 text-center text-xs text-gray-500">
          Your planner is saved in this browser on this device.
        </p>
      </div>
    </main>
  );
}

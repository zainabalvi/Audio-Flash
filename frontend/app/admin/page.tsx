
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =   process.env.NEXT_PUBLIC_API_URL ||"http://127.0.0.1:8000";

type Overview = {
  message: string;
  admin_username: string;
  statistics: {
    total_users: number;
    active_users: number;
    admin_users: number;
    student_users: number;
  };
};

export default function AdminPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOverview() {
      const token = localStorage.getItem("audio_flash_token");

      if (!token) {
        setError("Please log in with an administrator account.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/admin/overview`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          setError("Your session is invalid or expired. Please log in again.");
          return;
        }

        if (response.status === 403) {
          setError("Access denied. Administrator permissions are required.");
          return;
        }

        if (!response.ok) {
          setError("Unable to load administrator statistics.");
          return;
        }

        const result: Overview = await response.json();
        setData(result);
      } catch {
        setError("Cannot connect to the backend. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  const stats = data
    ? [
        { label: "Total Users", value: data.statistics.total_users },
        { label: "Active Users", value: data.statistics.active_users },
        { label: "Administrators", value: data.statistics.admin_users },
        { label: "Students", value: data.statistics.student_users },
      ]
    : [];

  const adminCount = data?.statistics.admin_users ?? 0;
  const studentCount = data?.statistics.student_users ?? 0;
  const roleTotal = adminCount + studentCount;

  const adminPercentage =
    roleTotal > 0 ? (adminCount / roleTotal) * 100 : 0;
  const studentPercentage =
    roleTotal > 0 ? (studentCount / roleTotal) * 100 : 0;

  const maxUsers = data
    ? Math.max(
        data.statistics.total_users,
        data.statistics.active_users,
        data.statistics.admin_users,
        data.statistics.student_users,
        1
      )
    : 1;

  const chartBars = data
    ? [
        {
          label: "Total Users",
          value: data.statistics.total_users,
          color: "bg-violet-600",
        },
        {
          label: "Active Users",
          value: data.statistics.active_users,
          color: "bg-indigo-500",
        },
        {
          label: "Administrators",
          value: data.statistics.admin_users,
          color: "bg-fuchsia-500",
        },
        {
          label: "Students",
          value: data.statistics.student_users,
          color: "bg-purple-400",
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-[#f8f7ff] p-4 text-gray-800 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-widest text-violet-600">
              AUDIO FLASH
            </p>
            <h1 className="mt-1 text-3xl font-bold">Admin Portal</h1>
            <p className="mt-2 text-gray-600">
              Manage access and review platform statistics.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-xl border border-violet-200 bg-white px-4 py-2 font-medium text-violet-700 transition hover:bg-violet-50"
          >
            Back to Dashboard
          </Link>
        </header>

        {loading && (
          <p className="rounded-xl bg-white p-5 shadow-sm">
            Loading administrator overview...
          </p>
        )}

        {!loading && error && (
          <section
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-red-700">
              Access or loading problem
            </h2>
            <p className="mt-2 text-gray-700">{error}</p>
            <Link
              href="/login"
              className="mt-4 inline-block rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-700"
            >
              Go to Login
            </Link>
          </section>
        )}

        {!loading && data && (
          <>
            <section className="mb-6 rounded-2xl bg-gradient-to-r from-violet-700 to-purple-500 p-6 text-white shadow-sm">
              <p className="text-sm text-violet-100">
                Administrator access verified
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Welcome, {data.admin_username}
              </h2>
              <p className="mt-2 text-sm text-violet-100">
                {data.message}
              </p>
            </section>

            {/* Summary statistics */}
            <section
              aria-label="User statistics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {stats.map((stat) => (
                <article
                  key={stat.label}
                  className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <p className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </p>
                  <p className="mt-3 break-words text-3xl font-bold text-violet-700">
                    {stat.value.toLocaleString()}
                  </p>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-violet-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400"
                      style={{
                        width: `${
                          data.statistics.total_users > 0
                            ? Math.min(
                                100,
                                (stat.value / data.statistics.total_users) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </article>
              ))}
            </section>

            {/* Analytics charts */}
            <section className="mt-8">
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-gray-900">
                  Governance Analytics
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Visual summaries based on the latest statistics returned by
                  the protected backend API.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Bar chart */}
                <article className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
                  <h3 className="text-lg font-bold">
                    User Statistics
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Compare user counts by category.
                  </p>

                  <div className="mt-8 space-y-6">
                    {chartBars.map((bar) => {
                      const width =
                        bar.value > 0
                          ? Math.max((bar.value / maxUsers) * 100, 2)
                          : 0;

                      return (
                        <div key={bar.label}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="text-sm font-medium text-gray-700">
                              {bar.label}
                            </span>
                            <span className="text-sm font-bold text-gray-900">
                              {bar.value.toLocaleString()}
                            </span>
                          </div>

                          <div
                            className="h-3 overflow-hidden rounded-full bg-violet-50"
                            role="img"
                            aria-label={`${bar.label}: ${bar.value} users`}
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${bar.color}`}
                              style={{ width: `${width}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-6 border-t border-gray-100 pt-4 text-xs text-gray-500">
                    Bar lengths are scaled against the largest displayed
                    count.
                  </p>
                </article>

                {/* Role distribution chart */}
                <article className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
                  <h3 className="text-lg font-bold">
                    Role Distribution
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Breakdown of administrator and student accounts.
                  </p>

                  <div className="mt-7 flex flex-col items-center gap-7 sm:flex-row sm:justify-around">
                    <div
                      className="relative h-44 w-44 shrink-0 rounded-full"
                      role="img"
                      aria-label={`Role distribution: ${adminCount} administrators and ${studentCount} students`}
                      style={{
                        background:
                          roleTotal > 0
                            ? `conic-gradient(#7c3aed 0% ${adminPercentage}%, #c4b5fd ${adminPercentage}% 100%)`
                            : "#ede9fe",
                      }}
                    >
                      <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white">
                        <span className="text-3xl font-bold text-violet-700">
                          {roleTotal.toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-500">
                          Total roles
                        </span>
                      </div>
                    </div>

                    <div className="w-full space-y-5 sm:w-auto">
                      <div className="flex items-start gap-3">
                        <span className="mt-1 h-3 w-3 shrink-0 rounded-sm bg-violet-600" />
                        <div>
                          <p className="text-sm text-gray-500">
                            Administrators
                          </p>
                          <p className="text-xl font-bold text-gray-900">
                            {adminCount.toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {adminPercentage.toFixed(1)}% of roles
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="mt-1 h-3 w-3 shrink-0 rounded-sm bg-violet-300" />
                        <div>
                          <p className="text-sm text-gray-500">Students</p>
                          <p className="text-xl font-bold text-gray-900">
                            {studentCount.toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {studentPercentage.toFixed(1)}% of roles
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {roleTotal === 0 && (
                    <p className="mt-5 text-center text-sm text-gray-500">
                      No role data is available yet.
                    </p>
                  )}

                  <p className="mt-6 border-t border-gray-100 pt-4 text-xs text-gray-500">
                    Percentages use the administrator and student counts
                    returned by the backend.
                  </p>
                </article>
              </div>
            </section>

            {/* Governance information */}
            <section className="mt-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">Governance Overview</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Administrator-only statistics are retrieved from the protected
                backend endpoint. Charts update when the page fetches the
                latest overview; they do not use hardcoded sample data.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  Protected API
                </span>
                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                  Live backend data
                </span>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  Responsive charts
                </span>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

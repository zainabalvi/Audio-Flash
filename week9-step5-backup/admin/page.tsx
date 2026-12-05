
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = "http://127.0.0.1:8000";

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

  return (
    <main className="min-h-screen bg-[#f8f7ff] p-4 text-gray-800 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-violet-600">
              AUDIO FLASH
            </p>
            <h1 className="mt-1 text-3xl font-bold">Admin Portal</h1>
            <p className="mt-2 text-gray-600">
              Manage access and review platform statistics.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-xl border border-violet-200 bg-white px-4 py-2 font-medium text-violet-700 hover:bg-violet-50"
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

            <section
              aria-label="User statistics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {stats.map((stat) => (
                <article
                  key={stat.label}
                  className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm"
                >
                  <p className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </p>
                  <p className="mt-3 break-words text-3xl font-bold text-violet-700">
                    {stat.value}
                  </p>
                </article>
              ))}
            </section>

            <section className="mt-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">Governance Overview</h2>
              <p className="mt-2 text-sm text-gray-600">
                These figures are loaded directly from the protected backend
                endpoint. Analytics and charts can be added in Step 5.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

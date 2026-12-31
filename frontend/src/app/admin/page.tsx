"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { PublicStats } from "@/lib/types";

const MODULES = [
  "Overview",
  "Subjects",
  "Sections",
  "Topics",
  "Subtopics",
  "Lessons",
  "MCQ Management",
  "Model Test Management",
  "Student Management",
  "Website Settings",
  "SEO Management",
  "Analytics",
];

export default function CustomAdminPage() {
  const [active, setActive] = useState("Overview");
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    apiFetch<PublicStats>("/core/stats/").then(setStats).catch(() => {});
  }, []);

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
      <aside className="bg-navy text-white rounded-xl p-4 space-y-1 self-start">
        <div className="font-bold text-lg px-3 pb-3 border-b border-white/10 mb-2">
          BCS<span className="text-brandCyan">1</span> Admin
        </div>
        {MODULES.map((m) => (
          <button
            key={m}
            onClick={() => setActive(m)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
              active === m ? "bg-brandYellow text-navy font-bold" : "text-white/80 hover:bg-white/10"
            }`}
          >
            {m}
          </button>
        ))}
      </aside>

      <section className="card-surface p-6">
        <h1 className="text-2xl font-bold mb-2">{active}</h1>
        <p className="text-sm text-navy/65 dark:text-white/65 mb-6">
          কাস্টম অ্যাডমিন ড্যাশবোর্ড — Django REST API (`/api/v1/`) এর সাথে যুক্ত।
        </p>

        {active === "Overview" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-offwhite dark:bg-navy"><div className="text-2xl font-bold">{stats?.total_subjects ?? "—"}</div><div className="text-xs opacity-70">Subjects</div></div>
            <div className="p-4 rounded-xl bg-offwhite dark:bg-navy"><div className="text-2xl font-bold">{stats?.total_lessons ?? "—"}</div><div className="text-xs opacity-70">Lessons</div></div>
            <div className="p-4 rounded-xl bg-offwhite dark:bg-navy"><div className="text-2xl font-bold">{stats?.total_mcqs ?? "—"}</div><div className="text-xs opacity-70">MCQs</div></div>
            <div className="p-4 rounded-xl bg-offwhite dark:bg-navy"><div className="text-2xl font-bold">{stats?.total_students ?? "—"}</div><div className="text-xs opacity-70">Students</div></div>
          </div>
        )}

        {active !== "Overview" && (
          <div className="p-4 rounded-xl bg-brandCyan/10 border border-brandCyan/30 text-sm">
            এই মডিউলের ব্যাকএন্ড REST API ইতিমধ্যে তৈরি আছে (`backend/apps/`), Admin JWT Token দিয়ে লগইন করে CRUD অপারেশন চালানো যাবে।
          </div>
        )}
      </section>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { apiFetch, toBengaliNumber } from "@/lib/api";
import type { Subject } from "@/lib/types";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ results: Subject[] }>("/learning/subjects/")
      .then((res) => setSubjects(res.results || []))
      .catch(() => setError("বিষয়সমূহ লোড করা যায়নি। ব্যাকএন্ড সার্ভার চালু আছে কিনা দেখুন।"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = subjects.filter(
    (s) =>
      s.name.toLowerCase().includes(q.toLowerCase()) ||
      (s.description || "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="badge-topic mb-2.5">
            <BookOpen className="w-3.5 h-3.5" />
            পূর্ণাঙ্গ বিসিএস সিলেবাস
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#101827] dark:text-white">
            সকল বিসিএস বিষয়সমূহ
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
            বিষয় → অধ্যায় → টপিক → পাঠ কাঠামোতে সাজানো। প্রতিটি পাঠে পাবেন বিস্তারিত ব্যাখ্যা, শর্ট নোট ও ভিডিও ক্লাস।
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="বিষয় খুঁজুন..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#162032] text-sm text-[#101827] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/50"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card-surface p-6 space-y-3">
              <div className="flex justify-between">
                <div className="w-12 h-12 skeleton" />
                <div className="w-16 h-6 skeleton rounded-full" />
              </div>
              <div className="h-6 w-2/3 skeleton" />
              <div className="h-4 w-full skeleton" />
              <div className="h-4 w-4/5 skeleton" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((sub) => (
            <Link
              key={sub.id}
              href={`/subjects/${sub.slug}`}
              className="card-interactive p-6 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <span className="w-12 h-12 rounded-2xl bg-[#F5F3ED] dark:bg-white/10 flex items-center justify-center text-2xl shadow-sm">
                    {sub.icon}
                  </span>
                  {sub.marks && <span className="badge-marks">{sub.marks}</span>}
                </div>
                <h2 className="text-lg font-bold text-[#101827] dark:text-white group-hover:text-[#0E6B7A] dark:group-hover:text-[#FFD54A] transition mb-1.5">
                  {sub.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {sub.description}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>
                  {toBengaliNumber(sub.topics_count)} টপিক · {toBengaliNumber(sub.lessons_count)} পাঠ
                </span>
                <span className="inline-flex items-center gap-1 text-[#0E6B7A] dark:text-[#43C6DB] group-hover:translate-x-1 transition-transform">
                  দেখুন <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <p className="text-base font-semibold text-[#101827] dark:text-white mb-1">
            কোনো বিষয় পাওয়া যায়নি
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            অন্য কোনো কি-ওয়ার্ড দিয়ে আবার চেষ্টা করুন।
          </p>
        </div>
      )}
    </div>
  );
}

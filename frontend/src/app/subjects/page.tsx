"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Search } from "lucide-react";
import { apiFetch, toBengaliNumber } from "@/lib/api";
import type { Subject } from "@/lib/types";
import { SubjectIcon, getSubjectMeta } from "@/components/SubjectIcon";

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
          {filtered.map((sub) => {
            const meta = getSubjectMeta(sub.slug);
            return (
              <Link
                key={sub.id}
                href={`/subjects/${sub.slug}`}
                className="relative rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between group min-h-[195px]"
              >
                {/* Background Image + High-Contrast Shadow Overlay */}
                <Image
                  src={meta.coverImage}
                  alt={sub.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-[1]"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(11,17,32,0.58) 0%, rgba(11,17,32,0.78) 52%, rgba(11,17,32,0.94) 100%)",
                  }}
                />
                <div className={`relative z-10 h-1 w-full bg-gradient-to-r ${meta.accentBar}`} />

                <div className="relative z-10 p-5 flex-1 flex flex-col justify-between text-white">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3.5">
                      <span className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-[#FFD54A] flex items-center justify-center group-hover:scale-105 transition-transform shadow-sm">
                        <SubjectIcon slug={sub.slug} size="xs" className="w-5 h-5" />
                      </span>
                      <div className="flex items-center gap-2">
                        {sub.marks && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#FFD54A] text-[#101827] shadow-sm tabular-nums">
                            {sub.marks}
                          </span>
                        )}
                        <span className="w-7 h-7 rounded-full bg-white/15 text-white group-hover:bg-[#FFD54A] group-hover:text-[#101827] flex items-center justify-center transition">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                    <h2 className="text-[17px] font-bold text-white group-hover:text-[#FFD54A] transition leading-snug mb-1.5 drop-shadow-sm">
                      {sub.name}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-200/95 leading-relaxed line-clamp-2 drop-shadow-sm">
                      {sub.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] font-semibold">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-white/15 text-white backdrop-blur-sm tabular-nums">
                        {toBengaliNumber(sub.topics_count)} টপিক
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#43C6DB]/25 text-[#7AE8F7] border border-[#43C6DB]/30 tabular-nums">
                        {toBengaliNumber(sub.lessons_count)} পাঠ
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FFD54A] group-hover:translate-x-0.5 transition-transform">
                      দেখুন <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 dark:text-white/20 mx-auto mb-3" />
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

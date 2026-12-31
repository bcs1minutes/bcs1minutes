"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  FileText,
  FolderOpen,
  Search,
} from "lucide-react";
import { apiFetch, toBengaliNumber } from "@/lib/api";
import type { SubjectDetail } from "@/lib/types";

export default function SubjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const [subject, setSubject] = useState<SubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    setError("");
    apiFetch<SubjectDetail>(`/learning/subjects/${params.slug}/`)
      .then(setSubject)
      .catch(() => setError("বিষয়টি লোড করা যায়নি। ব্যাকএন্ড সার্ভার চালু আছে কিনা দেখুন।"))
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="h-4 w-48 skeleton" />
        <div className="card-surface p-8 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 skeleton rounded-2xl" />
            <div className="space-y-2 flex-1">
              <div className="h-8 w-1/2 skeleton" />
              <div className="h-4 w-3/4 skeleton" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface p-5 h-24 skeleton" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="card-surface p-8">
          <h1 className="text-xl font-bold text-[#101827] dark:text-white mb-2">
            তথ্য লোড করা যায়নি
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
            {error || "বিষয়টি পাওয়া যায়নি।"}
          </p>
          <Link href="/subjects" className="btn-navy">
            সকল বিষয়ে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  const normalizedQ = q.trim().toLowerCase();
  const filteredLessons = (subject.lessons || []).filter(
    (l) =>
      l.title.toLowerCase().includes(normalizedQ) ||
      (l.summary || "").toLowerCase().includes(normalizedQ) ||
      (l.topic_title || "").toLowerCase().includes(normalizedQ)
  );

  const hasHierarchy = (subject.sections || []).some((s) =>
    (s.topics || []).some((t) => (t.lessons || []).length > 0)
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5"
      >
        <Link href="/" className="hover:text-[#0E6B7A] dark:hover:text-[#43C6DB] transition">
          হোম
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/subjects" className="hover:text-[#0E6B7A] dark:hover:text-[#43C6DB] transition">
          বিষয়সমূহ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#101827] dark:text-white">{subject.name}</span>
      </nav>

      {/* Subject Hero Banner */}
      <section className="card-surface overflow-hidden mb-8">
        <div className="bg-[#101827] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-4xl shrink-0">
            {subject.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {subject.marks && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFD54A] text-[#101827]">
                  নম্বর বণ্টন: {subject.marks}
                </span>
              )}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#43C6DB]/20 text-[#43C6DB] border border-[#43C6DB]/30">
                {toBengaliNumber(subject.topics_count)} টপিক ·{" "}
                {toBengaliNumber(subject.lessons_count)} পাঠ
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold leading-snug">{subject.name}</h1>
            <p className="text-sm sm:text-base text-slate-300 mt-1.5 leading-relaxed">
              {subject.description}
            </p>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="p-4 sm:p-5 bg-white dark:bg-[#162032] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="এই বিষয়ের মধ্যে টপিক বা পাঠ খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-[#F5F3ED]/60 dark:bg-[#101827] text-sm text-[#101827] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/50"
            />
          </div>
          {filteredLessons.length > 0 && (
            <Link
              href={`/lessons/${filteredLessons[0].slug}`}
              className="btn-primary shrink-0"
            >
              প্রথম পাঠ শুরু করুন <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </section>

      {/* Curriculum View: Hierarchical when no search query & sections exist */}
      {!normalizedQ && hasHierarchy ? (
        <div className="space-y-6">
          {subject.sections.map((section) => {
            const topicsWithLessons = (section.topics || []).filter(
              (t) => (t.lessons || []).length > 0
            );
            if (topicsWithLessons.length === 0) return null;
            return (
              <section key={section.id} className="card-surface overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200/80 dark:border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#43C6DB]/15 text-[#0E6B7A] dark:text-[#43C6DB] flex items-center justify-center shrink-0">
                    <FolderOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg text-[#101827] dark:text-white">
                      {section.title}
                    </h2>
                    {section.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {section.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  {topicsWithLessons.map((topic) => (
                    <div key={topic.id}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-2 h-2 rounded-full bg-[#FFD54A]" />
                        <h3 className="font-bold text-base text-[#101827] dark:text-[#FFD54A]">
                          {topic.title}
                        </h3>
                      </div>

                      <div className="space-y-2.5 pl-0 sm:pl-4">
                        {topic.lessons.map((lesson, idx) => (
                          <Link
                            key={lesson.id}
                            href={`/lessons/${lesson.slug}`}
                            className="group flex items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#F5F3ED]/50 dark:bg-[#101827]/70 hover:bg-white dark:hover:bg-white/10 hover:border-[#43C6DB] hover:shadow-sm transition"
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-[#101827] text-[#FFD54A] dark:bg-[#FFD54A]/15 dark:text-[#FFD54A] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {toBengaliNumber(idx + 1)}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-base text-[#101827] dark:text-white group-hover:text-[#0E6B7A] dark:group-hover:text-[#FFD54A] transition">
                                  {lesson.title}
                                </div>
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-1 mt-0.5">
                                  {lesson.summary}
                                </p>
                              </div>
                            </div>
                            <div className="hidden sm:flex items-center gap-3 shrink-0">
                              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                <Clock className="w-3.5 h-3.5" />
                                {lesson.read_time}
                              </span>
                              <span className="text-xs font-bold text-[#0E6B7A] dark:text-[#43C6DB] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                                পড়ুন <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : filteredLessons.length > 0 ? (
        <div className="space-y-3">
          {filteredLessons.map((lesson) => (
            <Link
              key={lesson.id}
              href={`/lessons/${lesson.slug}`}
              className="card-interactive p-5 flex items-start sm:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#43C6DB]/15 text-[#0E6B7A] dark:text-[#43C6DB] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  {lesson.topic_title && (
                    <span className="text-[11px] font-semibold text-[#0E6B7A] dark:text-[#43C6DB]">
                      {lesson.topic_title}
                    </span>
                  )}
                  <h2 className="font-bold text-base sm:text-lg text-[#101827] dark:text-white group-hover:text-[#0E6B7A] dark:group-hover:text-[#FFD54A] transition">
                    {lesson.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                    {lesson.summary}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E6B7A] dark:text-[#43C6DB] shrink-0">
                পড়ুন <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card-surface p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 dark:text-white/20 mx-auto mb-3" />
          <p className="text-base font-semibold text-[#101827] dark:text-white mb-1">
            এখনো কোনো পাঠ যোগ করা হয়নি
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {q ? "অন্য কোনো শব্দ দিয়ে অনুসন্ধান করুন।" : "শীঘ্রই এই বিষয়ের নতুন পাঠ যুক্ত করা হবে।"}
          </p>
        </div>
      )}
    </div>
  );
}

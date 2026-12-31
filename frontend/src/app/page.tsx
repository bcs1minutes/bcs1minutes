"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Layers,
  PlayCircle,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { apiFetch, toBengaliNumber } from "@/lib/api";
import type { GlobalSearchResult, LessonSummary, PublicStats, Subject } from "@/lib/types";

const QUICK_TAGS = [
  { label: "বাংলাদেশের সংবিধান", href: "/lessons/constitution-of-bangladesh" },
  { label: "বাংলাদেশ বিষয়াবলি", href: "/subjects/bangladesh-affairs" },
  { label: "মৌলিক অধিকার", href: "/lessons/fundamental-rights-of-bangladesh" },
  { label: "মুক্তিযুদ্ধ ১৯৭১", href: "/lessons/liberation-war-1971-overview" },
];

export default function HomePage() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [featured, setFeatured] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Live global search state
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GlobalSearchResult | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<PublicStats>("/core/stats/"),
      apiFetch<{ results: Subject[] }>("/learning/subjects/"),
      apiFetch<{ results: LessonSummary[] }>("/learning/lessons/?is_featured=true"),
    ])
      .then(([s, sub, feat]) => {
        setStats(s);
        setSubjects(sub.results || []);
        setFeatured(feat.results || []);
      })
      .catch(() =>
        setError("লাইভ ডাটা লোড করতে ব্যাকএন্ড সার্ভার চালু করুন (http://localhost:8000)।")
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearching(false);
      return;
    }
    const timer = setTimeout(() => {
      setSearching(true);
      apiFetch<GlobalSearchResult>(`/core/search/?q=${encodeURIComponent(trimmed)}`)
        .then((res) => {
          setSearchResults(res);
          setSearchOpen(true);
        })
        .catch(() => setSearchResults(null))
        .finally(() => setSearching(false));
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const hasSearchHits =
    searchResults &&
    (searchResults.subjects.length > 0 ||
      searchResults.lessons.length > 0 ||
      searchResults.topics.length > 0);

  return (
    <div className="overflow-x-clip">
      {/* Hero Section */}
      <section className="relative bg-[#101827] text-white pt-16 pb-24 sm:pt-20 sm:pb-28 px-4 sm:px-6 overflow-hidden">
        {/* Subtle decorative background gradients */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full bg-[#43C6DB]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-8 w-[360px] h-[260px] rounded-full bg-[#FFD54A]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-[#43C6DB]/15 text-[#43C6DB] border border-[#43C6DB]/30 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক।
          </span>

          <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.28] tracking-tight text-white mb-5">
            বিসিএস প্রস্তুতি হোক আরও{" "}
            <span className="text-[#FFD54A] underline decoration-[#43C6DB]/60 decoration-4 underline-offset-8">
              সহজ, গোছানো ও স্মার্ট
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto mb-8 leading-relaxed">
            অধ্যায়ভিত্তিক নোট, পরীক্ষার শর্টকাট, ভিডিও ক্লাস, MCQ অনুশীলন এবং টাইমারযুক্ত মডেল টেস্ট—বাংলাদেশের শিক্ষার্থীদের জন্য সম্পূর্ণ ফ্রি।
          </p>

          {/* Live Bengali Search Bar */}
          <div ref={searchBoxRef} className="relative max-w-2xl mx-auto mb-6 text-left">
            <div className="relative flex items-center bg-white dark:bg-[#162032] rounded-2xl shadow-lg border border-white/20 focus-within:ring-4 focus-within:ring-[#43C6DB]/35 transition">
              <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
              <input
                type="search"
                value={query}
                onFocus={() => query.trim() && setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="যেকোনো বিষয় বা টপিক খুঁজুন... (যেমন: সংবিধান, মুক্তিযুদ্ধ)"
                className="w-full py-3.5 sm:py-4 px-3.5 bg-transparent text-[#101827] dark:text-white placeholder:text-slate-400 text-sm sm:text-base focus:outline-none"
                aria-label="বিষয় বা পাঠ খুঁজুন"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSearchResults(null);
                    setSearchOpen(false);
                  }}
                  aria-label="সার্চ মুছে ফেলুন"
                  className="p-2 mr-2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {searchOpen && query.trim() && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#162032] text-[#101827] dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden z-40 max-h-80 overflow-y-auto thin-scroll">
                {searching ? (
                  <div className="p-4 text-sm text-slate-500 dark:text-slate-300 text-center">
                    খোঁজা হচ্ছে...
                  </div>
                ) : hasSearchHits ? (
                  <div className="divide-y divide-slate-100 dark:divide-white/10">
                    {searchResults!.lessons.length > 0 && (
                      <div className="p-2">
                        <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          পাঠসমূহ
                        </div>
                        {searchResults!.lessons.map((l) => (
                          <Link
                            key={l.slug}
                            href={`/lessons/${l.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F5F3ED] dark:hover:bg-white/10 transition"
                          >
                            <div>
                              <div className="text-sm font-semibold">{l.title}</div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {l.subject_name}
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#43C6DB] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    )}
                    {searchResults!.subjects.length > 0 && (
                      <div className="p-2">
                        <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          বিষয়সমূহ
                        </div>
                        {searchResults!.subjects.map((s) => (
                          <Link
                            key={s.slug}
                            href={`/subjects/${s.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F5F3ED] dark:hover:bg-white/10 text-sm font-semibold transition"
                          >
                            <span>{s.icon}</span>
                            <span>{s.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 text-sm text-slate-500 dark:text-slate-300 text-center">
                    &ldquo;{query}&rdquo; দিয়ে কোনো পাঠ পাওয়া যায়নি।
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Topic Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-9">
            <span className="text-xs text-slate-400">জনপ্রিয়:</span>
            {QUICK_TAGS.map((tag) => (
              <Link
                key={tag.href}
                href={tag.href}
                className="text-xs font-medium px-3 py-1 rounded-full bg-white/10 hover:bg-[#FFD54A] hover:text-[#101827] text-slate-200 border border-white/10 transition"
              >
                {tag.label}
              </Link>
            ))}
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/lessons/constitution-of-bangladesh"
              className="btn-primary px-6 py-3 text-base"
            >
              পড়াশোনা শুরু করুন <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/subjects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/25 bg-white/5 text-white font-semibold text-base hover:border-[#43C6DB] hover:text-[#43C6DB] transition"
            >
              সকল বিষয় দেখুন
            </Link>
            <Link
              href="/model-tests"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-slate-200 font-semibold text-base hover:text-[#FFD54A] transition"
            >
              <PlayCircle className="w-4 h-4 text-[#43C6DB]" />
              মডেল টেস্ট
            </Link>
          </div>
        </div>
      </section>

      {/* Live Backend Statistics Cards */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 -mt-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            {
              label: "মোট বিষয়",
              en: "Subjects",
              val: stats?.total_subjects,
              icon: Layers,
              accent: "bg-[#43C6DB]/15 text-[#0E6B7A] dark:text-[#43C6DB]",
            },
            {
              label: "মোট পাঠ",
              en: "Lessons",
              val: stats?.total_lessons,
              icon: FileText,
              accent: "bg-[#FFD54A]/25 text-[#6B4F00] dark:text-[#FFD54A]",
            },
            {
              label: "MCQ প্রশ্ন",
              en: "Practice Bank",
              val: stats?.total_mcqs,
              icon: CheckCircle2,
              accent: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
            },
            {
              label: "মোট শিক্ষার্থী",
              en: "Students",
              val: stats?.total_students,
              icon: Users,
              accent: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.en}
                className="card-surface p-5 flex items-center gap-4 hover:shadow-md transition"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  {loading ? (
                    <div className="h-7 w-14 skeleton mb-1" />
                  ) : (
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#101827] dark:text-white leading-tight">
                      {toBengaliNumber(item.val)}
                    </div>
                  )}
                  <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
                    {item.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-[#FFD54A]/15 border border-[#FFD54A]/50 px-4 py-3 text-center text-sm font-medium text-[#6B4F00] dark:text-[#FFD54A]">
            {error}
          </div>
        )}
      </section>

      {/* Featured Lessons — Highlighted right away for fast learning */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="badge-topic mb-2">শুরু করার সেরা পাঠ</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101827] dark:text-white">
              নির্বাচিত ও জনপ্রিয় পাঠসমূহ
            </h2>
          </div>
          <Link
            href="/subjects/bangladesh-affairs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline"
          >
            বাংলাদেশ বিষয়াবলি দেখুন <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="card-surface p-6 space-y-3">
                <div className="h-5 w-32 skeleton" />
                <div className="h-7 w-3/4 skeleton" />
                <div className="h-4 w-full skeleton" />
                <div className="h-4 w-2/3 skeleton" />
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {featured.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.slug}`}
                className="card-interactive p-6 sm:p-7 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="badge-topic">{lesson.subject_name}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {lesson.read_time}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#101827] dark:text-white group-hover:text-[#0E6B7A] dark:group-hover:text-[#FFD54A] transition mb-2">
                    {lesson.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {lesson.summary}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-sm font-semibold">
                  <span className="text-slate-500 dark:text-slate-400">
                    {lesson.topic_title || "বিস্তারিত নোট + ভিডিও"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#101827] dark:text-[#FFD54A] group-hover:translate-x-1 transition-transform">
                    পড়া শুরু করুন <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-surface p-8 text-center text-slate-600 dark:text-slate-300 text-sm">
            এখনো কোনো নির্বাচিত পাঠ পাওয়া যায়নি।
          </div>
        )}
      </section>

      {/* Subjects Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101827] dark:text-white">
              বিসিএস প্রিলিমিনারি বিষয়সমূহ
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1">
              সব বিষয়, টপিক ও পাঠ সরাসরি Django ডাটাবেস থেকে সাজানো
            </p>
          </div>
          <Link
            href="/subjects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline"
          >
            সকল বিষয় দেখুন <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card-surface p-6 space-y-3">
                <div className="flex justify-between">
                  <div className="w-10 h-10 skeleton" />
                  <div className="w-16 h-6 skeleton rounded-full" />
                </div>
                <div className="h-6 w-2/3 skeleton" />
                <div className="h-4 w-full skeleton" />
              </div>
            ))}
          </div>
        ) : subjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map((sub) => (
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
                  <h3 className="text-lg font-bold text-[#101827] dark:text-white group-hover:text-[#0E6B7A] dark:group-hover:text-[#FFD54A] transition mb-1.5">
                    {sub.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {sub.description}
                  </p>
                </div>
                <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>{toBengaliNumber(sub.topics_count)} টপিক</span>
                  <span className="inline-flex items-center gap-1 text-[#0E6B7A] dark:text-[#43C6DB]">
                    {toBengaliNumber(sub.lessons_count)} পাঠ →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-surface p-10 text-center text-slate-600 dark:text-slate-300 text-sm">
            বিষয় তালিকা পাওয়া যায়নি। ব্যাকএন্ড চালু করে `python manage.py seed_bcs1minutes` চালান।
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-white dark:bg-[#141e30] py-16 sm:py-20 border-y border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="badge-marks mb-2">সহজ ৪টি ধাপ</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101827] dark:text-white">
              কীভাবে স্মার্ট প্রস্তুতি নেবেন?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
              প্রতিদিন মাত্র কয়েক মিনিট সময় দিয়ে ধারাবাহিকভাবে এগিয়ে থাকুন
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Layers,
                step: "১",
                title: "বিষয় নির্বাচন",
                desc: "বিসিএস সিলেবাসের ১০টি বিষয়ের যেকোনোটি বেছে নিন।",
              },
              {
                icon: BookOpen,
                step: "২",
                title: "গোছানো পাঠ পড়ুন",
                desc: "সহজ বাংলা ব্যাখ্যা, শর্ট নোট ও ভিডিও ক্লাস এক সাথে দেখুন।",
              },
              {
                icon: CheckCircle2,
                step: "৩",
                title: "MCQ অনুশীলন",
                desc: "তাৎক্ষণিক ব্যাখ্যাসহ আনলিমিটেড প্র্যাকটিস করে দুর্বলতা কাটিয়ে উঠুন।",
              },
              {
                icon: ClipboardCheck,
                step: "৪",
                title: "মডেল টেস্ট",
                desc: "টাইমার ও নেগেটিভ মার্কিংসহ নিজেকে পরীক্ষা করে আত্মবিশ্বাস বাড়ান।",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-6 rounded-2xl bg-[#F5F3ED] dark:bg-[#101827] border border-slate-200/80 dark:border-white/10"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#101827] text-[#FFD54A] dark:bg-[#FFD54A] dark:text-[#101827] flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-300 dark:text-white/15">
                      ০{item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-[#101827] dark:text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16">
        <div className="relative overflow-hidden rounded-3xl bg-[#101827] text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-white/10 shadow-lg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#FFD54A]/15 blur-3xl"
          />
          <div className="relative max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              আজই শুরু করুন আপনার{" "}
              <span className="text-[#FFD54A]">ফ্রি বিসিএস প্রস্তুতি</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              অ্যাকাউন্ট খুলে পাঠ সম্পন্ন চিহ্নিত করুন, গুরুত্বপূর্ণ নোট বুকমার্ক করুন এবং নিজের অগ্রগতি ট্র্যাক করুন।
            </p>
          </div>
          <div className="relative flex flex-wrap gap-3 shrink-0">
            <Link href="/register" className="btn-primary px-6 py-3">
              ফ্রি অ্যাকাউন্ট খুলুন <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/lessons/constitution-of-bangladesh"
              className="inline-flex items-center px-5 py-3 rounded-xl border border-white/25 text-white font-semibold text-sm hover:border-[#43C6DB] hover:text-[#43C6DB] transition"
            >
              সংবিধান পাঠ পড়ুন
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

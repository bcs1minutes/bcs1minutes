"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Layers,
  LibraryBig,
  Search,
  Target,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { apiFetch, toBengaliNumber } from "@/lib/api";
import type { GlobalSearchResult, LessonSummary, PublicStats, Subject } from "@/lib/types";
import { SubjectIcon, getSubjectMeta } from "@/components/SubjectIcon";

const HERO_VIDEO_ID = "umc83XBJx0E";

function getLessonThumb(lesson: LessonSummary): { src: string; alt: string } {
  if (lesson.subject_slug === "bangladesh-affairs") {
    return { src: "/images/bangladesh-constitution.jpg", alt: lesson.title };
  }
  return { src: "/images/hero-bcs.jpg", alt: lesson.title };
}

export default function HomePage() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [featured, setFeatured] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const toggleHeroSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage(
        JSON.stringify({
          event: "command",
          func: nextMuted ? "mute" : "unMute",
          args: [],
        }),
        "*"
      );
      if (!nextMuted) {
        win.postMessage(
          JSON.stringify({ event: "command", func: "setVolume", args: [100] }),
          "*"
        );
      }
    }
  };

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
      {/* Clean, Simple, Professional Split Hero with Dedicated WebP Background */}
      <section className="relative bg-[#0B1120] text-white py-14 sm:py-20 px-4 sm:px-6 overflow-hidden">
        <Image
          src="/images/hero-bg.webp"
          alt="BCS1Minutes Background"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B1120]/85 via-[#101827]/72 to-[#0B1120]/80"
        />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left: Clean headline + search + 2 CTAs */}
          <div className="text-center lg:text-left max-w-xl mx-auto lg:mx-0">
            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.24] tracking-tight text-white mb-4">
              বিসিএস প্রস্তুতি হোক{" "}
              <span className="text-[#FFD54A]">সহজ, গোছানো ও স্মার্ট</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 mb-7 leading-relaxed">
              অধ্যায়ভিত্তিক নোট, শর্টকাট, ভিডিও ক্লাস ও মডেল টেস্ট—সবকিছু এক জায়গায়।
            </p>

            {/* Clean Search Bar */}
            <div ref={searchBoxRef} className="relative mb-6 text-left">
              <div className="relative flex items-center bg-white dark:bg-[#162032] rounded-xl shadow-md border border-white/15 focus-within:ring-4 focus-within:ring-[#43C6DB]/30 transition">
                <Search className="w-5 h-5 text-slate-400 ml-4 shrink-0" />
                <input
                  type="search"
                  value={query}
                  onFocus={() => query.trim() && setSearchOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="বিষয় বা টপিক খুঁজুন (যেমন: সংবিধান, English Grammar)"
                  className="w-full py-3.5 px-3.5 bg-transparent text-[#101827] dark:text-white placeholder:text-slate-400 text-sm sm:text-base focus:outline-none"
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
                <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#162032] text-[#101827] dark:text-slate-100 rounded-xl border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden z-40 max-h-80 overflow-y-auto thin-scroll">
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
                              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F5F3ED] dark:hover:bg-white/10 transition"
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
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#F5F3ED] dark:hover:bg-white/10 text-sm font-semibold transition"
                            >
                              <SubjectIcon slug={s.slug} size="sm" />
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

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                href="/lessons/constitution-of-bangladesh"
                className="btn-primary px-6 py-3 text-base"
              >
                পড়াশোনা শুরু করুন <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/subjects"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/20 text-white font-semibold text-base hover:bg-white/10 transition"
              >
                সকল বিষয় দেখুন
              </Link>
            </div>
          </div>

          {/* Right: Continuous Auto-Playing Muted Loop Video Card */}
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#0B1220] aspect-video">
              <Image
                src="/images/hero-bcs.jpg"
                alt="BCS1Minutes পরিচিতি ভিডিও"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <iframe
                ref={iframeRef}
                className="relative z-10 w-full h-full"
                src={`https://www.youtube.com/embed/${HERO_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${HERO_VIDEO_ID}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`}
                title="BCS1Minutes Intro Video"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
              <button
                type="button"
                onClick={toggleHeroSound}
                aria-label={muted ? "সাউন্ড চালু করুন" : "সাউন্ড বন্ধ করুন"}
                title={muted ? "Unmute video" : "Mute video"}
                className="absolute top-3 right-3 z-20 w-11 h-11 rounded-full bg-[#0B1120]/75 hover:bg-[#FFD54A] text-white hover:text-[#101827] backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg transition-all duration-150"
              >
                {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Cute, Compact, Mobile-Friendly Live Statistics Strip */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 -mt-7">
        <div className="bg-white dark:bg-[#1A2538] rounded-2xl border border-slate-200/90 dark:border-slate-700/70 shadow-md shadow-slate-900/5 dark:shadow-black/40 overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-700/60">
            {[
              {
                label: "মোট বিষয়",
                val: stats?.total_subjects,
                icon: LibraryBig,
                iconBg: "bg-cyan-50 dark:bg-[#43C6DB]/20 text-[#0E6B7A] dark:text-[#43C6DB] border-cyan-200/80 dark:border-[#43C6DB]/40",
              },
              {
                label: "মোট পাঠ",
                val: stats?.total_lessons,
                icon: BookMarked,
                iconBg: "bg-amber-50 dark:bg-[#FFD54A]/20 text-amber-700 dark:text-[#FFD54A] border-amber-200/80 dark:border-[#FFD54A]/40",
              },
              {
                label: "MCQ প্রশ্ন",
                val: stats?.total_mcqs,
                icon: Target,
                iconBg: "bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/40",
              },
              {
                label: "শিক্ষার্থী",
                val: stats?.total_students,
                icon: GraduationCap,
                iconBg: "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/40",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`group px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center gap-2.5 sm:gap-3 hover:bg-[#F5F3ED]/60 dark:hover:bg-white/[0.03] transition ${
                    idx % 2 === 1 ? "border-l border-slate-100 dark:border-slate-700/60 sm:border-l-0" : ""
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${item.iconBg}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    {loading ? (
                      <div className="h-5 w-10 skeleton mb-1" />
                    ) : (
                      <div className="text-lg sm:text-xl font-bold text-[#101827] dark:text-white leading-none tabular-nums">
                        {toBengaliNumber(item.val)}
                      </div>
                    )}
                    <div className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                      {item.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-[#FFD54A]/15 border border-[#FFD54A]/50 px-4 py-3 text-center text-sm font-medium text-[#6B4F00] dark:text-[#FFD54A]">
            {error}
          </div>
        )}
      </section>

      {/* Compact Featured Lessons — Every card has top picture + compact text */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="badge-topic mb-2">শুরু করার সেরা পাঠ</span>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#101827] dark:text-white">
              নির্বাচিত ও জনপ্রিয় পাঠসমূহ
            </h2>
          </div>
          <Link
            href="/subjects/bangladesh-affairs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline"
          >
            সব পাঠ দেখুন <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-surface overflow-hidden">
                <div className="h-32 skeleton rounded-none" />
                <div className="p-4 space-y-2">
                  <div className="h-4 w-24 skeleton" />
                  <div className="h-5 w-4/5 skeleton" />
                  <div className="h-3.5 w-full skeleton" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((lesson) => {
              const thumb = getLessonThumb(lesson);
              return (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.slug}`}
                  className="card-interactive overflow-hidden flex flex-col group"
                >
                  {/* Compact Top Thumbnail */}
                  <div className="relative h-32 w-full overflow-hidden bg-[#101827]">
                    <Image
                      src={thumb.src}
                      alt={thumb.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101827]/70 via-[#101827]/10 to-transparent" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFD54A] text-[#101827] shadow-sm">
                      <Zap className="w-3 h-3" /> বিশেষ পাঠ
                    </span>
                    <span className="absolute bottom-2 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#101827]/75 backdrop-blur-sm text-[11px] font-medium text-white">
                      <Clock className="w-3 h-3 text-[#43C6DB]" />
                      {lesson.read_time}
                    </span>
                  </div>

                  {/* Compact Text Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0E6B7A] dark:text-[#43C6DB] mb-1.5">
                        <SubjectIcon slug={lesson.subject_slug} size="xs" />
                        <span className="truncate">{lesson.subject_name}</span>
                      </div>
                      <h3 className="text-[15px] sm:text-base font-bold text-[#101827] dark:text-white group-hover:text-[#0E6B7A] dark:group-hover:text-[#FFD54A] transition leading-snug line-clamp-2 mb-1.5">
                        {lesson.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {lesson.summary}
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-400 dark:text-slate-400 truncate max-w-[60%]">
                        {lesson.topic_title || "নোট ও ভিডিও"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#101827] dark:text-[#FFD54A] group-hover:translate-x-0.5 transition-transform shrink-0">
                        পড়ুন <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="card-surface p-8 text-center text-slate-600 dark:text-slate-300 text-sm">
            এখনো কোনো নির্বাচিত পাঠ পাওয়া যায়নি।
          </div>
        )}
      </section>

      {/* Polished Professional Subjects Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl sm:text-[1.75rem] font-bold text-[#101827] dark:text-white">
              বিসিএস প্রিলিমিনারি বিষয়সমূহ
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              অধ্যায়ভিত্তিক সাজানো পূর্ণাঙ্গ সিলেবাস — প্রতিটি বিষয়ে ক্লিক করে শুরু করুন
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card-surface p-5 space-y-3">
                <div className="flex justify-between">
                  <div className="w-11 h-11 skeleton" />
                  <div className="w-16 h-6 skeleton rounded-full" />
                </div>
                <div className="h-5 w-2/3 skeleton" />
                <div className="h-4 w-full skeleton" />
              </div>
            ))}
          </div>
        ) : subjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((sub) => {
              const meta = getSubjectMeta(sub.slug);
              return (
                <Link
                  key={sub.id}
                  href={`/subjects/${sub.slug}`}
                  className="relative rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between group min-h-[195px]"
                >
                  {/* Subject Background Image + High-Contrast Shadow Overlay */}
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
                      <h3 className="text-[17px] font-bold text-white group-hover:text-[#FFD54A] transition leading-snug mb-1.5 drop-shadow-sm">
                        {sub.name}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-200/95 leading-relaxed line-clamp-2 drop-shadow-sm">
                        {sub.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span className="px-2 py-0.5 rounded-md bg-white/15 text-white backdrop-blur-sm tabular-nums">
                          {toBengaliNumber(sub.topics_count)} টপিক
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#43C6DB]/25 text-[#7AE8F7] border border-[#43C6DB]/30 tabular-nums">
                          {toBengaliNumber(sub.lessons_count)} পাঠ
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#FFD54A] group-hover:translate-x-0.5 transition-transform">
                        শুরু করুন →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="card-surface p-10 text-center text-slate-600 dark:text-slate-300 text-sm">
            বিষয় তালিকা পাওয়া যায়নি। ব্যাকএন্ড চালু করে `python manage.py seed_bcs1minutes` চালান।
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-white dark:bg-[#141e30] py-14 sm:py-16 border-y border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="badge-marks mb-2">সহজ ৪টি ধাপ</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#101827] dark:text-white">
              কীভাবে স্মার্ট প্রস্তুতি নেবেন?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5">
              প্রতিদিন মাত্র কয়েক মিনিট সময় দিয়ে ধারাবাহিকভাবে এগিয়ে থাকুন
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  className="p-5 rounded-2xl bg-[#F5F3ED] dark:bg-[#101827] border border-slate-200/80 dark:border-white/10"
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#101827] text-[#FFD54A] dark:bg-[#FFD54A] dark:text-[#101827] flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-slate-300 dark:text-white/15">
                      ০{item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-[#101827] dark:text-white mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14">
        <div className="relative overflow-hidden rounded-3xl bg-[#101827] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-white/10 shadow-lg">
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

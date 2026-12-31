"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lightbulb,
  ListTree,
  PlayCircle,
  Table2,
  X,
  Zap,
} from "lucide-react";
import { apiFetch, extractYouTubeId, formatBengaliDate } from "@/lib/api";
import type { LessonBlock, LessonDetail, SubjectDetail } from "@/lib/types";
import AdSlot from "@/components/AdSlot";
import { SubjectIcon } from "@/components/SubjectIcon";

function renderFormattedLine(text: string) {
  const colonIdx = text.indexOf(":");
  if (colonIdx > 0 && colonIdx < 48) {
    const label = text.slice(0, colonIdx);
    const rest = text.slice(colonIdx + 1);
    return (
      <>
        <strong className="font-bold text-[#101827] dark:text-white">{label}:</strong>
        <span className="text-slate-700 dark:text-slate-200">{rest}</span>
      </>
    );
  }
  return <span className="text-slate-700 dark:text-slate-200">{text}</span>;
}

function LessonBlockRenderer({ block }: { block: LessonBlock }) {
  switch (block.block_type) {
    case "heading":
      return (
        <h2
          id={`sec-${block.id}`}
          className="scroll-mt-24 pt-6 pb-2.5 text-xl sm:text-2xl font-bold text-[#101827] dark:text-white border-b border-slate-200/80 dark:border-white/10 flex items-center gap-2.5"
        >
          <span className="w-1.5 h-6 rounded-full bg-[#43C6DB] shrink-0" aria-hidden="true" />
          <span>{block.content}</span>
        </h2>
      );

    case "definition":
      return (
        <div className="rounded-2xl bg-[#43C6DB]/10 dark:bg-[#43C6DB]/10 border border-[#43C6DB]/30 border-l-4 border-l-[#43C6DB] p-5">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0E6B7A] dark:text-[#43C6DB] mb-1.5 uppercase tracking-wide">
            <BookOpen className="w-4 h-4" />
            <span>{block.title || "সংজ্ঞা"}</span>
          </div>
          <p className="text-[#101827] dark:text-slate-100 leading-[1.85] font-medium">
            {block.content}
          </p>
        </div>
      );

    case "list": {
      const items = block.content
        .split("\n")
        .map((s) => s.replace(/^[-•*]\s*/, "").trim())
        .filter(Boolean);
      return (
        <div className="rounded-2xl bg-[#F5F3ED]/70 dark:bg-[#101827]/70 border border-slate-200/80 dark:border-white/10 p-5">
          {block.title && (
            <h3 className="font-bold text-base text-[#101827] dark:text-white mb-3">
              {block.title}
            </h3>
          )}
          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 leading-[1.8]">
                <span className="mt-2.5 w-2 h-2 rounded-full bg-[#43C6DB] shrink-0" />
                <span className="text-[16px] sm:text-[17px]">{renderFormattedLine(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case "table": {
      const rows = block.content.split("\n").map((r) => r.trim()).filter(Boolean);
      if (rows.length === 0) return null;
      const headerCells = rows[0].split("|").map((c) => c.trim());
      const bodyRows = rows.slice(1).map((r) => r.split("|").map((c) => c.trim()));
      return (
        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 overflow-hidden shadow-sm bg-white dark:bg-[#101827]">
          {block.title && (
            <div className="px-5 py-3 bg-[#101827] text-white dark:bg-white/[0.06] flex items-center gap-2 font-bold text-sm sm:text-base">
              <Table2 className="w-4 h-4 text-[#FFD54A]" />
              <span>{block.title}</span>
            </div>
          )}
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full text-sm sm:text-[15px] min-w-[440px]">
              <thead>
                <tr className="bg-slate-100 dark:bg-white/10 text-[#101827] dark:text-white">
                  {headerCells.map((cell, ci) => (
                    <th
                      key={ci}
                      className="px-4 py-3 text-left font-bold border-b border-slate-200 dark:border-white/10"
                    >
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {bodyRows.map((cells, ri) => (
                  <tr
                    key={ri}
                    className="odd:bg-white even:bg-[#F5F3ED]/40 dark:odd:bg-transparent dark:even:bg-white/[0.025] hover:bg-[#43C6DB]/5 transition"
                  >
                    {cells.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`px-4 py-3 leading-relaxed ${
                          ci === 0
                            ? "font-semibold text-[#101827] dark:text-white"
                            : "text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    case "note":
      return (
        <div className="rounded-2xl bg-[#FFD54A]/15 dark:bg-[#FFD54A]/10 border border-[#FFD54A]/40 border-l-4 border-l-[#FFD54A] p-5">
          <div className="flex items-center gap-2 font-bold text-sm text-[#6B4F00] dark:text-[#FFD54A] mb-1.5">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>{block.title || "গুরুত্বপূর্ণ নোট"}</span>
          </div>
          <p className="text-[#101827] dark:text-slate-100 leading-[1.8] text-[15px] sm:text-base">
            {block.content}
          </p>
        </div>
      );

    case "example":
      return (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 border-l-4 border-l-emerald-500 p-5">
          <div className="font-bold text-sm text-emerald-800 dark:text-emerald-300 mb-1.5">
            {block.title || "উদাহরণ"}
          </div>
          <p className="text-[#101827] dark:text-slate-100 leading-[1.8]">{block.content}</p>
        </div>
      );

    case "code":
      return (
        <div className="rounded-2xl overflow-hidden border border-slate-700 bg-[#0D1320] text-slate-100">
          {block.title && (
            <div className="px-4 py-2 text-xs font-semibold text-slate-300 bg-white/5 border-b border-white/10">
              {block.title}
            </div>
          )}
          <pre className="p-4 text-sm overflow-x-auto thin-scroll font-mono">
            <code>{block.content}</code>
          </pre>
        </div>
      );

    case "image":
      return (
        <figure className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#101827]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.content} alt={block.title || "পাঠ চিত্র"} className="w-full h-auto" />
          {block.title && (
            <figcaption className="px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400 text-center">
              {block.title}
            </figcaption>
          )}
        </figure>
      );

    default:
      return (
        <p className="text-[16px] sm:text-[17px] leading-[1.85] text-slate-700 dark:text-slate-200">
          {block.content}
        </p>
      );
  }
}

export default function LessonClient() {
  const params = useParams<{ slug: string }>();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [subjectNav, setSubjectNav] = useState<SubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ type: "ok" | "warn"; text: string } | null>(null);

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    setError("");
    setActionMsg(null);
    setDrawerOpen(false);

    apiFetch<LessonDetail>(`/learning/lessons/${params.slug}/`)
      .then((data) => {
        setLesson(data);
        apiFetch<SubjectDetail>(`/learning/subjects/${data.subject_slug}/`)
          .then(setSubjectNav)
          .catch(() => setSubjectNav(null));
      })
      .catch(() =>
        setError("পাঠটি লোড করা যায়নি। ব্যাকএন্ড সার্ভার চালু আছে কিনা যাচাই করুন।")
      )
      .finally(() => setLoading(false));
  }, [params?.slug]);

  const headings = useMemo(
    () => (lesson?.blocks || []).filter((b) => b.block_type === "heading"),
    [lesson]
  );

  const showNotice = (type: "ok" | "warn", text: string) => {
    setActionMsg({ type, text });
    setTimeout(() => setActionMsg(null), 4000);
  };

  const handleToggleComplete = () => {
    if (!lesson) return;
    apiFetch<{ is_completed: boolean }>(`/learning/lessons/${lesson.slug}/toggle_complete/`, {
      method: "POST",
    })
      .then((r) => {
        setLesson({ ...lesson, is_completed: r.is_completed });
        showNotice(
          "ok",
          r.is_completed ? "পাঠটি সম্পন্ন হিসেবে সংরক্ষিত হয়েছে।" : "সম্পন্ন চিহ্নটি সরানো হয়েছে।"
        );
      })
      .catch(() => showNotice("warn", "প্রোগ্রেস সেভ করতে অনুগ্রহ করে লগইন করুন।"));
  };

  const handleToggleBookmark = () => {
    if (!lesson) return;
    apiFetch<{ is_bookmarked: boolean }>(`/learning/lessons/${lesson.slug}/toggle_bookmark/`, {
      method: "POST",
    })
      .then((r) => {
        setLesson({ ...lesson, is_bookmarked: r.is_bookmarked });
        showNotice(
          "ok",
          r.is_bookmarked ? "পাঠটি বুকমার্ক করা হয়েছে।" : "বুকমার্ক তালিকা থেকে সরানো হয়েছে।"
        );
      })
      .catch(() => showNotice("warn", "বুকমার্ক করতে অনুগ্রহ করে লগইন করুন।"));
  };

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
    if (!lesson) return null;
    const sections = subjectNav?.sections || [];
    const hasHierarchy = sections.some((s) =>
      (s.topics || []).some((t) => (t.lessons || []).length > 0)
    );

    return (
      <div className="space-y-4">
        <div className="pb-3.5 border-b border-slate-200/80 dark:border-white/10">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0E6B7A] dark:text-[#43C6DB] mb-2">
            বিষয় সিলেবাস
          </div>
          <Link
            href={`/subjects/${lesson.subject_slug}`}
            onClick={onNavigate}
            className="flex items-center gap-2.5 font-bold text-base text-[#101827] dark:text-white hover:text-[#0E6B7A] dark:hover:text-[#FFD54A] transition"
          >
            <SubjectIcon slug={lesson.subject_slug} size="sm" />
            <span className="leading-tight">{lesson.subject_name}</span>
          </Link>
        </div>

        <nav aria-label="বিষয়ের পাঠ তালিকা" className="space-y-4">
          {hasHierarchy ? (
            sections.map((section) => {
              const validTopics = (section.topics || []).filter(
                (t) => (t.lessons || []).length > 0
              );
              if (validTopics.length === 0) return null;
              return (
                <div key={section.id} className="space-y-3">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 px-2">
                    {section.title}
                  </div>
                  {validTopics.map((topic) => (
                    <div key={topic.id} className="space-y-1">
                      <div className="text-[11px] font-semibold text-[#0E6B7A] dark:text-[#43C6DB] px-2">
                        {topic.title}
                      </div>
                      {topic.lessons.map((item) => {
                        const active = item.slug === lesson.slug;
                        return (
                          <Link
                            key={item.id}
                            href={`/lessons/${item.slug}`}
                            onClick={onNavigate}
                            className={`block px-3 py-2 rounded-r-xl text-sm leading-snug transition ${
                              active
                                ? "bg-[#FFD54A]/20 dark:bg-[#FFD54A]/15 border-l-4 border-[#FFD54A] font-bold text-[#101827] dark:text-[#FFD54A]"
                                : "border-l-2 border-transparent text-slate-700 dark:text-slate-300 hover:bg-[#F5F3ED] dark:hover:bg-white/5 hover:border-[#43C6DB]"
                            }`}
                          >
                            {item.title}
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </div>
              );
            })
          ) : (
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-[#0E6B7A] dark:text-[#43C6DB] px-2 mb-1">
                {lesson.topic_title || "পাঠ তালিকা"}
              </div>
              <div className="px-3 py-2 rounded-r-xl bg-[#FFD54A]/20 border-l-4 border-[#FFD54A] font-bold text-sm text-[#101827] dark:text-[#FFD54A]">
                {lesson.title}
              </div>
            </div>
          )}
        </nav>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_230px] gap-7">
        <div className="hidden lg:block card-surface p-5 h-96 skeleton" />
        <div className="max-w-[780px] mx-auto w-full card-surface p-6 sm:p-10 space-y-5">
          <div className="h-5 w-48 skeleton" />
          <div className="h-10 w-4/5 skeleton" />
          <div className="h-4 w-60 skeleton" />
          <div className="h-56 w-full skeleton rounded-2xl" />
          <div className="h-24 w-full skeleton" />
          <div className="h-44 w-full skeleton" />
        </div>
        <div className="hidden lg:block card-surface p-5 h-60 skeleton" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="card-surface p-8">
          <h1 className="text-xl font-bold text-[#101827] dark:text-white mb-2">
            পাঠটি পাওয়া যায়নি
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
            {error || "অনুগ্রহ করে সঠিক লিংক দিয়ে আবার চেষ্টা করুন।"}
          </p>
          <Link href="/subjects" className="btn-navy">
            সকল বিষয়ে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  const ytId = extractYouTubeId(lesson.youtube_url);
  const updatedLabel = formatBengaliDate(lesson.updated_at);
  const bannerImage =
    lesson.subject_slug === "bangladesh-affairs"
      ? {
          src: "/images/bangladesh-constitution.jpg",
          alt: `${lesson.title} — বাংলাদেশ বিষয়াবলি ব্যানার`,
        }
      : {
          src: "/images/hero-bcs.jpg",
          alt: `${lesson.title} — BCS1Minutes পাঠ ব্যানার`,
        };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Mobile Sidebar Trigger */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#162032] border border-slate-200 dark:border-white/15 text-sm font-semibold text-[#101827] dark:text-white shadow-sm hover:border-[#43C6DB] transition"
        >
          <ListTree className="w-4 h-4 text-[#43C6DB]" />
          <span>পাঠ তালিকা ({lesson.subject_name})</span>
        </button>
        <Link
          href={`/subjects/${lesson.subject_slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline shrink-0"
        >
          সব পাঠ <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Mobile Collapsible Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101827]/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-[84%] max-w-[320px] h-full bg-white dark:bg-[#162032] shadow-2xl p-5 overflow-y-auto thin-scroll border-r border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-sm text-[#101827] dark:text-white">
                বিষয় ও টপিক নেভিগেশন
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="তালিকা বন্ধ করুন"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      {/* 3-Column W3Schools-style Desktop Reading Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_230px] gap-7 items-start">
        {/* Left Sidebar */}
        <aside className="hidden lg:block sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto thin-scroll card-surface p-5">
          <SidebarContent />
        </aside>

        {/* Center Distraction-Free Reading Surface */}
        <article className="w-full max-w-[780px] mx-auto min-w-0">
          <div className="card-surface p-6 sm:p-10 space-y-8">
            {/* 1. টপিক (Topic) */}
            <header id="lesson-topic" className="space-y-4">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400"
              >
                <Link href="/" className="hover:text-[#0E6B7A] dark:hover:text-[#43C6DB] transition">
                  হোম
                </Link>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                <Link
                  href={`/subjects/${lesson.subject_slug}`}
                  className="hover:text-[#0E6B7A] dark:hover:text-[#43C6DB] transition"
                >
                  {lesson.subject_name}
                </Link>
                {lesson.topic_title && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-semibold text-[#101827] dark:text-slate-100">
                      {lesson.topic_title}
                    </span>
                  </>
                )}
              </nav>

              <div className="flex flex-wrap items-center gap-2">
                <span className="badge-topic">
                  <SubjectIcon slug={lesson.subject_slug} size="xs" />
                  <span>{lesson.subject_name}</span>
                  {lesson.topic_title && (
                    <>
                      <ChevronRight className="w-3 h-3 opacity-70" />
                      <span>{lesson.topic_title}</span>
                    </>
                  )}
                </span>
              </div>

              {/* 2. টাইটেল (Title) + Metadata + Action Icons */}
              <div id="lesson-title" className="pt-1 space-y-3">
                <h1 className="text-2xl sm:text-4xl font-bold leading-[1.32] text-[#101827] dark:text-white">
                  {lesson.title}
                </h1>
                {lesson.summary && (
                  <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-[1.75]">
                    {lesson.summary}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="w-4 h-4 text-[#43C6DB]" />
                      পড়তে সময়: {lesson.read_time}
                    </span>
                    {updatedLabel && (
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="w-4 h-4 text-[#FFD54A]" />
                        আপডেট: {updatedLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleComplete}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        lesson.is_completed
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                          : "bg-white dark:bg-[#101827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{lesson.is_completed ? "সম্পন্ন" : "সম্পন্ন করুন"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        lesson.is_bookmarked
                          ? "bg-[#FFD54A] text-[#101827] border-[#FFD54A] shadow-sm"
                          : "bg-white dark:bg-[#101827] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/15 hover:border-[#FFD54A]"
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${lesson.is_bookmarked ? "fill-current" : ""}`}
                      />
                      <span>{lesson.is_bookmarked ? "সেভড" : "বুকমার্ক"}</span>
                    </button>
                  </div>
                </div>

                {actionMsg && (
                  <div
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium border ${
                      actionMsg.type === "ok"
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
                        : "bg-[#FFD54A]/20 border-[#FFD54A]/50 text-[#6B4F00] dark:text-[#FFD54A]"
                    }`}
                  >
                    {actionMsg.text}
                  </div>
                )}
              </div>
            </header>

            {/* 3. ডিটেইলস (Details) */}
            <section id="lesson-details" className="lesson-prose space-y-5">
              <figure className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-sm bg-[#101827]">
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src={bannerImage.src}
                    alt={bannerImage.alt}
                    fill
                    priority
                    sizes="(max-width: 780px) 100vw, 720px"
                    className="object-cover"
                  />
                </div>
              </figure>

              {lesson.blocks.length > 0 ? (
                lesson.blocks.map((block) => <LessonBlockRenderer key={block.id} block={block} />)
              ) : (
                <p className="text-slate-600 dark:text-slate-300">
                  এই পাঠের বিস্তারিত বিবরণ শীঘ্রই যুক্ত করা হবে।
                </p>
              )}
            </section>

            {/* 4. শর্ট নোট (Short Note) */}
            {lesson.important_notes?.length > 0 && (
              <section
                id="short-note"
                className="scroll-mt-24 rounded-2xl bg-[#FFD54A]/15 dark:bg-[#FFD54A]/10 border border-[#FFD54A]/45 border-l-4 border-l-[#FFD54A] p-6 shadow-sm"
              >
                <div className="flex items-center gap-2.5 mb-3.5">
                  <span className="w-9 h-9 rounded-xl bg-[#FFD54A] text-[#101827] flex items-center justify-center shrink-0 shadow-sm">
                    <Zap className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-bold text-lg sm:text-xl text-[#101827] dark:text-[#FFD54A] leading-tight">
                      শর্ট নোট (দ্রুত রিভিশন)
                    </h2>
                    <p className="text-xs text-[#6B4F00] dark:text-amber-200/80">
                      বিসিএস পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্য ও শর্টকাট
                    </p>
                  </div>
                </div>
                <ul className="space-y-2.5">
                  {lesson.important_notes.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[15px] sm:text-base leading-[1.75] text-[#101827] dark:text-slate-100"
                    >
                      <CheckCircle2 className="w-4 h-4 mt-1.5 text-[#B48200] dark:text-[#FFD54A] shrink-0" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 5. ভিডিও ক্লাস (Video) */}
            {ytId && (
              <section
                id="video-class"
                className="scroll-mt-24 rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/15 bg-white dark:bg-[#101827] shadow-sm"
              >
                <div className="px-5 py-3.5 bg-[#101827] text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#FFD54A] text-[#101827] flex items-center justify-center shrink-0">
                      <PlayCircle className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-bold text-sm sm:text-base leading-tight truncate">
                        ভিডিও ক্লাস: {lesson.topic_title || lesson.subject_name}
                      </h2>
                      <p className="text-[11px] text-slate-300 truncate">
                        বিষয়টি আরও ভালোভাবে বুঝতে ভিডিও লেকচারটি দেখুন
                      </p>
                    </div>
                  </div>
                </div>
                <div className="aspect-video w-full bg-black">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                    title={`ভিডিও ক্লাস: ${lesson.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </section>
            )}

            {/* Previous / Next Lesson buttons */}
            <div className="pt-6 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lesson.previous_lesson ? (
                <Link
                  href={`/lessons/${lesson.previous_lesson.slug}`}
                  className="group p-4 rounded-2xl border border-slate-200 dark:border-white/15 bg-[#F5F3ED]/60 dark:bg-[#101827]/70 hover:border-[#43C6DB] hover:bg-white dark:hover:bg-white/5 transition flex items-center gap-3"
                >
                  <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-[#43C6DB] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      পূর্ববর্তী পাঠ
                    </div>
                    <div className="text-sm font-bold text-[#101827] dark:text-white truncate">
                      {lesson.previous_lesson.title}
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {lesson.next_lesson ? (
                <Link
                  href={`/lessons/${lesson.next_lesson.slug}`}
                  className="group p-4 rounded-2xl bg-[#101827] text-white dark:bg-[#FFD54A] dark:text-[#101827] hover:opacity-95 shadow-sm transition flex items-center justify-between gap-3 sm:text-right"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-slate-300 dark:text-[#101827]/70">
                      পরবর্তী পাঠ
                    </div>
                    <div className="text-sm font-bold truncate">{lesson.next_lesson.title}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#FFD54A] dark:text-[#101827] shrink-0" />
                </Link>
              ) : (
                <Link
                  href={`/subjects/${lesson.subject_slug}`}
                  className="group p-4 rounded-2xl bg-[#101827] text-white dark:bg-[#FFD54A] dark:text-[#101827] hover:opacity-95 shadow-sm transition flex items-center justify-between gap-3 sm:text-right"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-slate-300 dark:text-[#101827]/70">
                      আরও পড়ুন
                    </div>
                    <div className="text-sm font-bold truncate">{lesson.subject_name}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#FFD54A] dark:text-[#101827] shrink-0" />
                </Link>
              )}
            </div>
          </div>

          <AdSlot label="Advertisement" />
        </article>

        {/* Right Sticky Table of Contents */}
        <aside className="hidden lg:block sticky top-24 self-start card-surface p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            এই পাঠে যা আছে
          </div>
          <ul className="space-y-1.5 text-sm border-l border-slate-200 dark:border-white/10 pl-3">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#sec-${h.id}`}
                  className="block py-1 text-slate-600 dark:text-slate-300 hover:text-[#0E6B7A] dark:hover:text-[#43C6DB] leading-snug transition"
                >
                  {h.content}
                </a>
              </li>
            ))}
            {lesson.important_notes?.length > 0 && (
              <li>
                <a
                  href="#short-note"
                  className="inline-flex items-center gap-1.5 py-1 font-semibold text-[#8A6500] dark:text-[#FFD54A] hover:underline transition"
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>শর্ট নোট</span>
                </a>
              </li>
            )}
            {ytId && (
              <li>
                <a
                  href="#video-class"
                  className="inline-flex items-center gap-1.5 py-1 font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline transition"
                >
                  <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>ভিডিও ক্লাস</span>
                </a>
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}

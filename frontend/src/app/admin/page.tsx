"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  FolderPlus,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { apiFetch, clearTokens, getAccessToken, setTokens, toBengaliNumber } from "@/lib/api";
import type {
  LessonBlock,
  LessonDetail,
  LessonSummary,
  PublicStats,
  SectionItem,
  Subject,
  SubjectDetail,
} from "@/lib/types";

const MODULES = [
  { id: "Overview", label: "Overview", icon: LayoutDashboard },
  { id: "Structure", label: "Sections & Topics", icon: FolderPlus },
  { id: "Editor", label: "New / Edit Lesson", icon: FilePlus2 },
  { id: "Lessons", label: "All Lessons", icon: Globe },
];

type DraftBlock = Omit<LessonBlock, "id">;

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

const DEFAULT_BLOCKS: DraftBlock[] = [
  { block_type: "heading", title: "", content: "মূল ধারণা", order: 0 },
  { block_type: "definition", title: "সংজ্ঞা", content: "", order: 1 },
  { block_type: "paragraph", title: "", content: "", order: 2 },
];

export default function CustomAdminPage() {
  const [active, setActive] = useState("Overview");
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [authed, setAuthed] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login state (credentials read from backend/.env via Django auth API)
  const [email, setEmail] = useState("admin@bcs1minutes.com");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Create / Edit Lesson composer state
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string>("");
  const [subjectSections, setSubjectSections] = useState<SectionItem[]>([]);
  const [sectionId, setSectionId] = useState<string>("");
  const [topicId, setTopicId] = useState<string>("");
  const [lessonOrder, setLessonOrder] = useState<string>("1");

  // Quick Section / Topic creator & editor state
  const [editingSecId, setEditingSecId] = useState<number | null>(null);
  const [newSecTitle, setNewSecTitle] = useState("");
  const [newSecSlug, setNewSecSlug] = useState("");
  const [newSecDesc, setNewSecDesc] = useState("");
  const [newSecOrder, setNewSecOrder] = useState("1");
  const [editingTopId, setEditingTopId] = useState<number | null>(null);
  const [newTopSecId, setNewTopSecId] = useState("");
  const [newTopTitle, setNewTopTitle] = useState("");
  const [newTopSlug, setNewTopSlug] = useState("");
  const [newTopOrder, setNewTopOrder] = useState("1");
  const [structMsg, setStructMsg] = useState("");

  // Separate .env Edit/Delete action password gate
  const [pendingAction, setPendingAction] = useState<{ label: string; run: () => Promise<void> | void } | null>(null);
  const [actionPass, setActionPass] = useState("");
  const [actionPassErr, setActionPassErr] = useState("");
  const [verifyingPass, setVerifyingPass] = useState(false);

  const requireActionPassword = (label: string, run: () => Promise<void> | void) => {
    setActionPass("");
    setActionPassErr("");
    setPendingAction({ label, run });
  };

  const handleVerifyActionPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingAction) return;
    setVerifyingPass(true);
    setActionPassErr("");
    try {
      await apiFetch("/core/verify-action-password/", {
        method: "POST",
        body: JSON.stringify({ password: actionPass }),
      });
      const fn = pendingAction.run;
      setPendingAction(null);
      setActionPass("");
      await fn();
    } catch {
      setActionPassErr("ভুল পাসওয়ার্ড! backend/.env এর ADMIN_ACTION_PASSWORD দিন।");
    } finally {
      setVerifyingPass(false);
    }
  };
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [readTime, setReadTime] = useState("৫ মিনিট");
  const [youtubeUrl, setYoutubeUrl] = useState("https://www.youtube.com/watch?v=aqz-KE-bpKQ");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [shortNotes, setShortNotes] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [blocks, setBlocks] = useState<DraftBlock[]>(DEFAULT_BLOCKS);
  const [submitting, setSubmitting] = useState(false);
  const [savedSlug, setSavedSlug] = useState("");
  const [formError, setFormError] = useState("");

  const loadDashboard = () => {
    Promise.all([
      apiFetch<PublicStats>("/core/stats/"),
      apiFetch<{ results: Subject[] }>("/learning/subjects/"),
      apiFetch<{ results: LessonSummary[] }>("/learning/lessons/"),
    ])
      .then(([s, sub, les]) => {
        setStats(s);
        const subList = sub.results || [];
        setSubjects(subList);
        if (!subjectId && subList.length > 0) {
          setSubjectId(String(subList[0].id));
        }
        setLessons(les.results || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const token = getAccessToken();
    setAuthed(Boolean(token));
    setCheckingAuth(false);
    if (token) loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEditingSlug(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setReadTime("৫ মিনিট");
    setYoutubeUrl("https://www.youtube.com/watch?v=aqz-KE-bpKQ");
    setSeoTitle("");
    setSeoDescription("");
    setShortNotes("");
    setIsFeatured(false);
    setBlocks(DEFAULT_BLOCKS);
    setSavedSlug("");
    setFormError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg("");
    setLoggingIn(true);
    try {
      const res = await apiFetch<{ access: string; refresh: string }>("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setTokens(res.access, res.refresh);
      setAuthed(true);
      setPassword("");
      loadDashboard();
    } catch {
      setAuthMsg("লগইন ব্যর্থ হয়েছে। backend/.env ফাইলের ADMIN_EMAIL ও ADMIN_PASSWORD যাচাই করুন।");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    clearTokens();
    setAuthed(false);
    resetForm();
  };

  const handleEditLesson = async (targetSlug: string) => {
    setFormError("");
    setSavedSlug("");
    try {
      const detail = await apiFetch<LessonDetail>(`/learning/lessons/${targetSlug}/`);
      setEditingSlug(detail.slug);
      setSubjectId(String(detail.subject));
      setTitle(detail.title);
      setSlug(detail.slug);
      setSummary(detail.summary || "");
      setReadTime(detail.read_time || "৫ মিনিট");
      setYoutubeUrl(detail.youtube_url || "");
      setSeoTitle(detail.seo_title || "");
      setSeoDescription(detail.seo_description || "");
      setShortNotes((detail.important_notes || []).join("\n"));
      setIsFeatured(Boolean(detail.is_featured));
      setBlocks(
        detail.blocks?.length
          ? detail.blocks.map((b, i) => ({
              block_type: b.block_type,
              title: b.title || "",
              content: b.content || "",
              order: i,
            }))
          : DEFAULT_BLOCKS
      );
      setActive("Editor");
    } catch {
      setFormError("পাঠটি লোড করা যায়নি।");
    }
  };

  const addBlock = (block_type: DraftBlock["block_type"]) => {
    setBlocks((prev) => [...prev, { block_type, title: "", content: "", order: prev.length }]);
  };

  const updateBlock = (idx: number, patch: Partial<DraftBlock>) => {
    setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  };

  const removeBlock = (idx: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== idx));
  };

  const loadSubjectSections = (targetSubjectId: string) => {
    const subObj = subjects.find((s) => String(s.id) === String(targetSubjectId));
    if (!subObj) return;
    apiFetch<SubjectDetail>(`/learning/subjects/${subObj.slug}/`)
      .then((detail) => {
        const secs = detail.sections || [];
        setSubjectSections(secs);
        if (!newTopSecId && secs.length > 0) setNewTopSecId(String(secs[0].id));
      })
      .catch(() => setSubjectSections([]));
  };

  useEffect(() => {
    if (authed && subjectId && subjects.length > 0) {
      loadSubjectSections(subjectId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, subjectId, subjects.length]);

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setStructMsg("");
    if (!subjectId || !newSecTitle.trim()) return;
    const finalSlug = newSecSlug.trim() || toSlug(newSecTitle) || `section-${Date.now()}`;
    try {
      if (editingSecId) {
        await apiFetch(`/learning/sections/${editingSecId}/`, {
          method: "PATCH",
          body: JSON.stringify({
            subject: Number(subjectId),
            title: newSecTitle.trim(),
            slug: finalSlug,
            description: newSecDesc.trim(),
            order: Number(newSecOrder) || 1,
          }),
        });
        setStructMsg("Section সফলভাবে আপডেট হয়েছে!");
      } else {
        await apiFetch("/learning/sections/", {
          method: "POST",
          body: JSON.stringify({
            subject: Number(subjectId),
            title: newSecTitle.trim(),
            slug: finalSlug,
            description: newSecDesc.trim(),
            order: Number(newSecOrder) || 1,
            is_published: true,
          }),
        });
        setStructMsg("নতুন Section সফলভাবে তৈরি হয়েছে!");
      }
      setEditingSecId(null);
      setNewSecTitle("");
      setNewSecSlug("");
      setNewSecDesc("");
      setNewSecOrder("1");
      loadSubjectSections(subjectId);
      loadDashboard();
    } catch {
      setStructMsg("Section সংরক্ষণ করা যায়নি। Slug ইউনিক কিনা দেখুন।");
    }
  };

  const handleDeleteSection = async (secId: number, secTitle: string) => {
    if (!window.confirm(`"${secTitle}" Section এবং এর ভেতরের Topic গুলো মুছে ফেলবেন?`)) return;
    setStructMsg("");
    try {
      await apiFetch(`/learning/sections/${secId}/`, { method: "DELETE" });
      setStructMsg("Section মুছে ফেলা হয়েছে।");
      if (editingSecId === secId) setEditingSecId(null);
      loadSubjectSections(subjectId);
      loadDashboard();
    } catch {
      setStructMsg("Section মুছতে সমস্যা হয়েছে।");
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    setStructMsg("");
    const targetSec = newTopSecId || (subjectSections[0] ? String(subjectSections[0].id) : "");
    if (!targetSec || !newTopTitle.trim()) return;
    const finalSlug = newTopSlug.trim() || toSlug(newTopTitle) || `topic-${Date.now()}`;
    try {
      if (editingTopId) {
        await apiFetch(`/learning/topics/${editingTopId}/`, {
          method: "PATCH",
          body: JSON.stringify({
            section: Number(targetSec),
            title: newTopTitle.trim(),
            slug: finalSlug,
            order: Number(newTopOrder) || 1,
          }),
        });
        setStructMsg("Topic সফলভাবে আপডেট হয়েছে!");
      } else {
        await apiFetch("/learning/topics/", {
          method: "POST",
          body: JSON.stringify({
            section: Number(targetSec),
            title: newTopTitle.trim(),
            slug: finalSlug,
            description: "",
            order: Number(newTopOrder) || 1,
            is_published: true,
          }),
        });
        setStructMsg("নতুন Topic সফলভাবে তৈরি হয়েছে!");
      }
      setEditingTopId(null);
      setNewTopTitle("");
      setNewTopSlug("");
      setNewTopOrder("1");
      loadSubjectSections(subjectId);
      loadDashboard();
    } catch {
      setStructMsg("Topic সংরক্ষণ করা যায়নি। Slug ইউনিক কিনা দেখুন।");
    }
  };

  const handleDeleteTopic = async (topId: number, topTitle: string) => {
    if (!window.confirm(`"${topTitle}" Topic মুছে ফেলবেন?`)) return;
    setStructMsg("");
    try {
      await apiFetch(`/learning/topics/${topId}/`, { method: "DELETE" });
      setStructMsg("Topic মুছে ফেলা হয়েছে।");
      if (editingTopId === topId) setEditingTopId(null);
      loadSubjectSections(subjectId);
      loadDashboard();
    } catch {
      setStructMsg("Topic মুছতে সমস্যা হয়েছে।");
    }
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSavedSlug("");
    if (!subjectId || !title.trim() || !slug.trim()) {
      setFormError("Subject, Title এবং URL Slug পূরণ করা আবশ্যক।");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        subject: Number(subjectId),
        section: sectionId ? Number(sectionId) : null,
        topic: topicId ? Number(topicId) : null,
        order: Number(lessonOrder) || 1,
        title: title.trim(),
        slug: slug.trim(),
        summary: summary.trim(),
        read_time: readTime.trim() || "৫ মিনিট",
        youtube_url: youtubeUrl.trim(),
        is_featured: isFeatured,
        is_published: true,
        seo_title: seoTitle.trim() || `${title.trim()} | BCS1Minutes`,
        seo_description: seoDescription.trim() || summary.trim(),
        important_notes: shortNotes
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        blocks: blocks
          .filter((b) => b.content.trim())
          .map((b, i) => ({
            block_type: b.block_type,
            title: b.title.trim(),
            content: b.content.trim(),
            order: i,
          })),
      };

      const saved = editingSlug
        ? await apiFetch<{ slug: string }>(`/learning/lessons/${editingSlug}/`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch<{ slug: string }>("/learning/lessons/", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      setSavedSlug(saved.slug);
      setEditingSlug(saved.slug);
      loadDashboard();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "পাঠ সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="card-surface p-8 h-64 skeleton" />
      </div>
    );
  }

  // SECURE GATE: Hide all admin tools until authenticated with Admin JWT
  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <form onSubmit={handleLogin} className="card-surface p-7 sm:p-9 space-y-5 shadow-lg">
          <div className="flex flex-col items-center text-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-[#101827] text-[#FFD54A] dark:bg-[#FFD54A] dark:text-[#101827] flex items-center justify-center shadow-sm">
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-[#101827] dark:text-white">
              BCS1Minutes Admin
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              সুরক্ষিত অ্যাডমিন প্যানেলে প্রবেশ করতে `backend/.env`-এ সেট করা ইমেইল ও পাসওয়ার্ড দিন।
            </p>
          </div>

          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Admin Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-[#F5F3ED]/60 dark:bg-[#0B1120] text-sm focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/50"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-[#F5F3ED]/60 dark:bg-[#0B1120] text-sm focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/50"
              />
            </label>
          </div>

          {authMsg && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 p-3 text-xs text-red-700 dark:text-red-300">
              {authMsg}
            </div>
          )}

          <button type="submit" disabled={loggingIn} className="btn-primary w-full py-3">
            {loggingIn ? "Signing In..." : "Sign In Securely"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
      {/* Sidebar */}
      <aside className="bg-[#0F172A] text-white rounded-2xl p-4 space-y-1.5 self-start shadow-lg border border-white/10">
        <div className="font-english font-bold text-lg px-3 pb-3 border-b border-white/10 mb-2">
          BCS<span className="text-[#43C6DB]">1</span> Admin
        </div>
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActive(m.id)}
              className={`w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl text-sm transition ${
                active === m.id
                  ? "bg-[#FFD54A] text-[#101827] font-bold"
                  : "text-slate-200 hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{m.label}</span>
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-300 hover:bg-red-500/15 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <section className="space-y-6 min-w-0">
        {active === "Overview" && (
          <div className="card-surface p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">Dashboard Overview</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Signed in as admin · connected to Django REST API
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActive("Editor");
                }}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" /> Create New Lesson
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Subjects", val: stats?.total_subjects },
                { label: "Lessons", val: stats?.total_lessons },
                { label: "MCQs", val: stats?.total_mcqs },
                { label: "Students", val: stats?.total_students },
              ].map((s) => (
                <div
                  key={s.label}
                  className="p-4 rounded-xl bg-[#F5F3ED] dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-700/70"
                >
                  <div className="text-2xl font-bold tabular-nums">{toBengaliNumber(s.val)}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "Structure" && (
          <div className="space-y-6">
            <div className="card-surface p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">Sections & Topics Manager</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    যেকোনো Subject-এর অধীনে Section (যেমন: বাংলাদেশের সংবিধান ও শাসনব্যবস্থা) এবং Topic তৈরি করুন।
                  </p>
                </div>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm font-semibold"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              {structMsg && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  {structMsg}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {/* Create Section */}
                <form
                  onSubmit={handleCreateSection}
                  className="p-5 rounded-2xl bg-[#F5F3ED]/60 dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-700/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-bold text-base">
                      {editingSecId ? "Edit Section" : "+ Create New Section"}
                    </h2>
                    {editingSecId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSecId(null);
                          setNewSecTitle("");
                          setNewSecSlug("");
                          setNewSecDesc("");
                          setNewSecOrder("1");
                        }}
                        className="text-xs text-slate-500 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    value={newSecTitle}
                    onChange={(e) => {
                      setNewSecTitle(e.target.value);
                      if (!newSecSlug) setNewSecSlug(toSlug(e.target.value));
                    }}
                    placeholder="Section title (e.g., মুক্তিযুদ্ধ ও বাংলাদেশের ইতিহাস)"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={newSecSlug}
                      onChange={(e) => setNewSecSlug(toSlug(e.target.value))}
                      placeholder="slug (english)"
                      className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm font-english"
                    />
                    <input
                      type="number"
                      min={1}
                      value={newSecOrder}
                      onChange={(e) => setNewSecOrder(e.target.value)}
                      placeholder="Order"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                    />
                  </div>
                  <input
                    value={newSecDesc}
                    onChange={(e) => setNewSecDesc(e.target.value)}
                    placeholder="Short description (optional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                  />
                  <button type="submit" className="btn-primary w-full">
                    {editingSecId ? "Update Section" : "Create Section"}
                  </button>
                </form>

                {/* Create Topic */}
                <form
                  onSubmit={handleCreateTopic}
                  className="p-5 rounded-2xl bg-[#F5F3ED]/60 dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-700/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-bold text-base">
                      {editingTopId ? "Edit Topic" : "+ Create New Topic inside Section"}
                    </h2>
                    {editingTopId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTopId(null);
                          setNewTopTitle("");
                          setNewTopSlug("");
                          setNewTopOrder("1");
                        }}
                        className="text-xs text-slate-500 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <select
                    value={newTopSecId}
                    onChange={(e) => setNewTopSecId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                  >
                    {subjectSections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.title}
                      </option>
                    ))}
                  </select>
                  <input
                    value={newTopTitle}
                    onChange={(e) => {
                      setNewTopTitle(e.target.value);
                      if (!newTopSlug) setNewTopSlug(toSlug(e.target.value));
                    }}
                    placeholder="Topic title (e.g., সংবিধানের মৌলিক ধারণা)"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={newTopSlug}
                      onChange={(e) => setNewTopSlug(toSlug(e.target.value))}
                      placeholder="slug (english)"
                      className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm font-english"
                    />
                    <input
                      type="number"
                      min={1}
                      value={newTopOrder}
                      onChange={(e) => setNewTopOrder(e.target.value)}
                      placeholder="Order"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                    />
                  </div>
                  <button type="submit" className="btn-navy w-full">
                    {editingTopId ? "Update Topic" : "Create Topic"}
                  </button>
                </form>
              </div>
            </div>

            {/* Existing Hierarchy Preview */}
            <div className="card-surface p-6 space-y-4">
              <h2 className="font-bold text-lg">Current Structure</h2>
              {subjectSections.length === 0 ? (
                <p className="text-sm text-slate-500">No sections yet for this subject.</p>
              ) : (
                subjectSections.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-4 rounded-xl bg-[#F5F3ED]/60 dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-700/70 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-base">
                        {sec.order}. {sec.title}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            requireActionPassword(`Edit Section: ${sec.title}`, () => {
                              setEditingSecId(sec.id);
                              setNewSecTitle(sec.title);
                              setNewSecSlug(sec.slug);
                              setNewSecDesc(sec.description || "");
                              setNewSecOrder(String(sec.order ?? 1));
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[#101827] dark:text-[#FFD54A] hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requireActionPassword(`Delete Section: ${sec.title}`, () =>
                              handleDeleteSection(sec.id, sec.title)
                            )
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                    <div className="pl-4 space-y-1.5 text-sm">
                      {(sec.topics || []).map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300 py-1 border-b border-slate-200/50 dark:border-white/5 last:border-0"
                        >
                          <div>
                            • <span className="font-semibold">{t.title}</span>{" "}
                            <span className="text-xs text-slate-400">
                              ({(t.lessons || []).length} parts)
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                requireActionPassword(`Edit Topic: ${t.title}`, () => {
                                  setEditingTopId(t.id);
                                  setNewTopSecId(String(sec.id));
                                  setNewTopTitle(t.title);
                                  setNewTopSlug(t.slug);
                                  setNewTopOrder(String(t.order ?? 1));
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:bg-[#43C6DB]/10"
                            >
                              <Pencil className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requireActionPassword(`Delete Topic: ${t.title}`, () =>
                                  handleDeleteTopic(t.id, t.title)
                                )
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {active === "Editor" && (
          <form onSubmit={handleSaveLesson} className="card-surface p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#101827] dark:text-white">
                  {editingSlug ? `Edit Lesson: ${editingSlug}` : "Create SEO-Friendly Lesson"}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Topic → Title → Details → Short Note → Video with live Google SEO metadata.
                </p>
              </div>
              {editingSlug && (
                <button type="button" onClick={resetForm} className="btn-secondary">
                  <Plus className="w-4 h-4" /> New Blank Lesson
                </button>
              )}
            </div>

            {savedSlug && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Lesson saved successfully!</span>
                </div>
                <Link
                  href={`/lessons/${savedSlug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline"
                >
                  View /lessons/{savedSlug} <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            )}

            {formError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 p-3 text-sm text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Subject
                </span>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Read Time
                </span>
                <input
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="৫ মিনিট"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Section (Optional)
                </span>
                <select
                  value={sectionId}
                  onChange={(e) => {
                    setSectionId(e.target.value);
                    setTopicId("");
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                >
                  <option value="">— Select Section —</option>
                  {subjectSections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Topic & Part Number
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={topicId}
                    onChange={(e) => setTopicId(e.target.value)}
                    className="col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                  >
                    <option value="">— Select Topic —</option>
                    {(
                      subjectSections.find((s) => String(s.id) === String(sectionId))?.topics || []
                    ).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={lessonOrder}
                    onChange={(e) => setLessonOrder(e.target.value)}
                    title="Part Order (1, 2, 3...)"
                    placeholder="Part #"
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                  />
                </div>
              </label>

              <label className="block space-y-1.5 md:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Lesson Title (H1)
                </span>
                <input
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!editingSlug && !slug) setSlug(toSlug(e.target.value));
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  SEO URL Slug
                </span>
                <input
                  value={slug}
                  onChange={(e) => setSlug(toSlug(e.target.value))}
                  required
                  disabled={Boolean(editingSlug)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm font-english disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  YouTube Video URL
                </span>
                <input
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm font-english"
                />
              </label>

              <label className="block space-y-1.5 md:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Summary / Lead Description
                </span>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
                />
              </label>
            </div>

            {/* Content Blocks Builder */}
            <div className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-slate-700/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-base">Details Content Blocks</h2>
                <div className="flex flex-wrap gap-1.5">
                  {(["heading", "definition", "paragraph", "list", "table", "note"] as const).map(
                    (bt) => (
                      <button
                        key={bt}
                        type="button"
                        onClick={() => addBlock(bt)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-600 hover:border-[#43C6DB]"
                      >
                        <Plus className="w-3 h-3" /> {bt}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {blocks.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#F5F3ED]/60 dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-700/70 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-[#0E6B7A] dark:text-[#43C6DB]">
                        {idx + 1}. {b.block_type}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeBlock(idx)}
                        className="text-slate-400 hover:text-red-500"
                        aria-label="Remove block"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {b.block_type !== "heading" && b.block_type !== "paragraph" && (
                      <input
                        value={b.title}
                        onChange={(e) => updateBlock(idx, { title: e.target.value })}
                        placeholder="Optional block title"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                      />
                    )}
                    <textarea
                      value={b.content}
                      onChange={(e) => updateBlock(idx, { content: e.target.value })}
                      rows={b.block_type === "table" || b.block_type === "list" ? 4 : 2}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#1A2538] text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Short Notes */}
            <label className="block space-y-1.5 pt-4 border-t border-slate-200/80 dark:border-slate-700/70">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Short Notes (One shortcut per line)
              </span>
              <textarea
                value={shortNotes}
                onChange={(e) => setShortNotes(e.target.value)}
                rows={4}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#FFD54A]/60 bg-[#FFD54A]/10 text-sm"
              />
            </label>

            {/* SEO Box */}
            <div className="p-5 rounded-2xl border border-[#43C6DB]/40 bg-[#43C6DB]/5 space-y-3">
              <div className="font-bold text-sm text-[#0E6B7A] dark:text-[#43C6DB]">
                SEO Metadata (Google Search Preview)
              </div>
              <input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="SEO Title (50–60 chars)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
              />
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                rows={2}
                placeholder="SEO Meta Description (140–160 chars)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0B1120] text-sm"
              />
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-700/70 font-english">
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  https://bcs1minutes.com/lessons/{slug || "your-lesson-slug"}
                </div>
                <div className="text-sm font-semibold text-blue-700 dark:text-blue-400 truncate">
                  {seoTitle || title || "Lesson SEO Title Preview"}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {seoDescription || summary || "Meta description preview..."}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded"
                />
                Feature on Homepage
              </label>
              <button type="submit" disabled={submitting} className="btn-primary px-6 py-3">
                {submitting
                  ? "Saving..."
                  : editingSlug
                  ? "Update Lesson"
                  : "Publish SEO Lesson"}
              </button>
            </div>
          </form>
        )}

        {active === "Lessons" && (
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-2xl font-bold">All Lessons ({lessons.length})</h1>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActive("Editor");
                }}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" /> New Lesson
              </button>
            </div>
            <div className="overflow-x-auto thin-scroll">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Title</th>
                    <th className="py-2.5 pr-4">Subject</th>
                    <th className="py-2.5 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {lessons.map((l) => (
                    <tr key={l.id}>
                      <td className="py-3 pr-4 font-semibold">{l.title}</td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                        {l.subject_name}
                      </td>
                      <td className="py-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            requireActionPassword(`Edit Lesson: ${l.title}`, () =>
                              handleEditLesson(l.slug)
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#101827] dark:text-[#FFD54A] hover:underline"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <Link
                          href={`/lessons/${l.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B7A] dark:text-[#43C6DB] hover:underline"
                        >
                          View <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Action Password Verification Modal (.env ADMIN_ACTION_PASSWORD) */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1120]/70 backdrop-blur-sm">
          <form
            onSubmit={handleVerifyActionPassword}
            className="w-full max-w-sm card-surface p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#FFD54A] text-[#101827] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-[#101827] dark:text-white">
                  Security Password Required
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {pendingAction.label}
                </p>
              </div>
            </div>
            <input
              type="password"
              autoFocus
              required
              value={actionPass}
              onChange={(e) => setActionPass(e.target.value)}
              placeholder="Enter Edit / Delete password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F3ED]/60 dark:bg-[#0B1120] text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD54A]/60"
            />
            {actionPassErr && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {actionPassErr}
              </p>
            )}
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  setPendingAction(null);
                  setActionPass("");
                  setActionPassErr("");
                }}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={verifyingPass} className="btn-primary px-4 py-2 text-xs">
                {verifyingPass ? "Checking..." : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

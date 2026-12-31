"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/auth/dashboard/")
      .then(setData)
      .catch(() => setError("ড্যাশবোর্ড দেখতে অনুগ্রহ করে Login করুন।"));
  }, []);

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="mb-4">{error}</p>
        <Link href="/login" className="px-5 py-2.5 rounded-lg bg-brandYellow text-navy font-bold">Login</Link>
      </div>
    );
  }
  if (!data) return <div className="max-w-4xl mx-auto px-4 py-20 text-center">লোড হচ্ছে...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">স্টুডেন্ট ড্যাশবোর্ড</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card-surface p-5"><div className="text-2xl font-bold text-brandCyan">{data.completion_percent}%</div><div className="text-xs opacity-70">সম্পন্ন পাঠ ({data.completed_lessons}/{data.total_lessons})</div></div>
        <div className="card-surface p-5"><div className="text-2xl font-bold text-brandYellow">{data.bookmarked_lessons}</div><div className="text-xs opacity-70">বুকমার্ক পাঠ</div></div>
        <div className="card-surface p-5"><div className="text-2xl font-bold text-emerald-600">{data.mcq_accuracy_percent}%</div><div className="text-xs opacity-70">MCQ সঠিকতার হার</div></div>
        <div className="card-surface p-5"><div className="text-2xl font-bold">{data.average_model_test_score}</div><div className="text-xs opacity-70">গড় মডেল টেস্ট স্কোর</div></div>
      </div>

      <div className="card-surface p-6">
        <h2 className="font-bold text-lg mb-4">সাম্প্রতিক মডেল টেস্ট</h2>
        {(data.recent_model_tests || []).length === 0 ? (
          <p className="text-sm opacity-70">এখনো কোনো মডেল টেস্ট দেননি।</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {data.recent_model_tests.map((t: any) => (
              <li key={t.id} className="flex justify-between border-b border-navy/10 dark:border-white/10 pb-2">
                <span>{t.title}</span>
                <strong>{t.score} / {t.total_marks}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

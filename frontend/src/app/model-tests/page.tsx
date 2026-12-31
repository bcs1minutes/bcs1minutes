"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { ModelTest } from "@/lib/types";

export default function ModelTestsPage() {
  const [tests, setTests] = useState<ModelTest[]>([]);

  useEffect(() => {
    apiFetch<{ results: ModelTest[] }>("/practice/model-tests/")
      .then((res) => setTests(res.results || []))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">বিসিএস মডেল টেস্ট</h1>
      <p className="text-sm text-navy/65 dark:text-white/65 mb-8">
        কাউন্টডাউন টাইমার, নেগেটিভ মার্কিং, মার্ক ফর রিভিউ এবং অটো-সাবমিট সুবিধা সহ।
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tests.map((t) => (
          <div key={t.id} className="card-surface p-6">
            <span className="text-xs font-semibold text-brandCyan">{t.subject_name || t.test_type}</span>
            <h2 className="text-xl font-bold mt-1 mb-2">{t.title}</h2>
            <p className="text-sm text-navy/70 dark:text-white/70 mb-4">{t.description}</p>
            <div className="flex flex-wrap gap-3 text-xs text-navy/65 dark:text-white/65 mb-5">
              <span>প্রশ্ন: {t.question_count}</span>
              <span>সময়: {t.duration_minutes} মিনিট</span>
              <span>মোট নম্বর: {t.total_marks}</span>
              <span>নেগেটিভ: -{t.negative_mark}</span>
            </div>
            <Link href={`/model-tests/${t.id}`} className="inline-flex px-4 py-2 rounded-lg bg-navy text-white dark:bg-brandYellow dark:text-navy text-sm font-semibold">
              পরীক্ষা শুরু করুন →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

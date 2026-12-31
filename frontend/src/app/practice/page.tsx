"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { MCQPublic } from "@/lib/types";

interface CheckResult {
  correct_option: string;
  is_correct: boolean;
  explanation: string;
  wrong_options_note: string;
}

export default function PracticePage() {
  const [mcqs, setMcqs] = useState<MCQPublic[]>([]);
  const [results, setResults] = useState<Record<number, CheckResult>>({});
  const [selected, setSelected] = useState<Record<number, string>>({});

  useEffect(() => {
    apiFetch<{ results: MCQPublic[] }>("/practice/mcqs/")
      .then((res) => setMcqs(res.results || []))
      .catch(() => {});
  }, []);

  async function handleSelect(mcqId: number, optionKey: string) {
    if (results[mcqId]) return;
    setSelected((s) => ({ ...s, [mcqId]: optionKey }));
    const res = await apiFetch<CheckResult>(`/practice/mcqs/${mcqId}/check_answer/`, {
      method: "POST",
      body: JSON.stringify({ selected_option: optionKey }),
    });
    setResults((r) => ({ ...r, [mcqId]: res }));
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">MCQ অনুশীলন</h1>
      <p className="text-sm text-navy/65 dark:text-white/65 mb-8">
        নিরাপত্তার জন্য উত্তর সাবমিট করার আগে ব্যাকএন্ড থেকে সঠিক উত্তর পাঠানো হয় না।
      </p>

      <div className="space-y-5">
        {mcqs.map((q, idx) => {
          const res = results[q.id];
          const chosen = selected[q.id];
          return (
            <div key={q.id} className="card-surface p-6">
              <div className="flex justify-between text-xs text-navy/60 dark:text-white/60 mb-2">
                <span>{q.subject_name}</span>
                <span>{q.bcs_year || q.difficulty}</span>
              </div>
              <p className="font-semibold text-lg mb-4">{idx + 1}. {q.question_text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  let cls = "border-navy/15 dark:border-white/15 hover:border-brandCyan";
                  if (res) {
                    if (opt.key === res.correct_option) cls = "bg-emerald-600/15 border-emerald-600 font-semibold";
                    else if (opt.key === chosen && !res.is_correct) cls = "bg-red-600/15 border-red-600";
                  }
                  return (
                    <button
                      key={opt.key}
                      disabled={!!res}
                      onClick={() => handleSelect(q.id, opt.key)}
                      className={`text-left px-4 py-2.5 rounded-lg border text-sm transition ${cls}`}
                    >
                      <strong className="mr-2">{opt.key}.</strong>{opt.text}
                    </button>
                  );
                })}
              </div>
              {res && (
                <div className="mt-4 p-3.5 rounded-lg bg-brandCyan/10 text-sm space-y-1">
                  <div><strong>ব্যাখ্যা:</strong> {res.explanation}</div>
                  {res.wrong_options_note && <div className="text-navy/75 dark:text-white/75"><strong>অন্যান্য অপশন:</strong> {res.wrong_options_note}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

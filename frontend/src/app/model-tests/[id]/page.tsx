"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { MCQPublic, ModelTest } from "@/lib/types";

export default function ModelTestEnginePage() {
  const params = useParams<{ id: string }>();
  const [test, setTest] = useState<ModelTest | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<MCQPublic[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<{ attempt: { id: number; answers: Record<string, string>; marked_for_review: number[] }; test: ModelTest; questions: MCQPublic[] }>(
      `/practice/model-tests/${params.id}/start/`,
      { method: "POST" }
    )
      .then((data) => {
        setAttemptId(data.attempt.id);
        setTest(data.test);
        setQuestions(data.questions);
        setAnswers(data.attempt.answers || {});
        setMarked(data.attempt.marked_for_review || []);
        setSecondsLeft((data.test.duration_minutes || 10) * 60);
      })
      .catch(() => setError("মডেল টেস্ট শুরু করতে অনুগ্রহ করে আগে Login করুন।"));
  }, [params?.id]);

  useEffect(() => {
    if (!attemptId || result) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          handleSubmit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, result]);

  async function saveAnswer(qId: number, key: string) {
    const next = { ...answers, [String(qId)]: key };
    setAnswers(next);
    if (attemptId && test) {
      apiFetch(`/practice/model-tests/${test.id}/save_progress/`, {
        method: "POST",
        body: JSON.stringify({ attempt_id: attemptId, answers: next, marked_for_review: marked }),
      }).catch(() => {});
    }
  }

  async function handleSubmit() {
    if (!attemptId || !test) return;
    const res = await apiFetch(`/practice/model-tests/${test.id}/submit/`, {
      method: "POST",
      body: JSON.stringify({ attempt_id: attemptId, answers }),
    });
    setResult(res);
  }

  if (error) return <div className="max-w-xl mx-auto px-4 py-16 text-center text-red-600">{error}</div>;
  if (!test) return <div className="max-w-xl mx-auto px-4 py-16 text-center">পরীক্ষা লোড হচ্ছে...</div>;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  if (result) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="card-surface p-8 text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">ফলাফল: {test.title}</h1>
          <div className="text-5xl font-extrabold text-brandCyan my-4">{result.attempt.score} / {result.total_marks}</div>
          <div className="flex justify-center gap-6 text-sm">
            <span className="text-emerald-600 font-semibold">সঠিক: {result.attempt.correct_count}</span>
            <span className="text-red-600 font-semibold">ভুল: {result.attempt.wrong_count}</span>
            <span>বাদ: {result.attempt.skipped_count}</span>
          </div>
        </div>
        <div className="space-y-4">
          {result.review.map((r: any, i: number) => (
            <div key={r.id} className="card-surface p-5">
              <p className="font-semibold mb-2">{i + 1}. {r.question_text}</p>
              <div className="text-sm mb-2">
                আপনার উত্তর: <strong>{r.selected_option || "বাদ"}</strong> | সঠিক উত্তর: <strong className="text-emerald-600">{r.correct_option}</strong>
              </div>
              <div className="text-sm p-3 rounded-lg bg-brandCyan/10">{r.explanation}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="sticky top-16 z-30 card-surface p-4 mb-6 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-lg">{test.title}</h1>
          <p className="text-xs text-navy/60 dark:text-white/60">নেগেটিভ মার্কিং: -{test.negative_mark}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono font-bold text-xl text-brandCyan">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
          <button onClick={handleSubmit} className="px-4 py-2 rounded-lg bg-brandYellow text-navy font-bold text-sm">
            সাবমিট করুন
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {questions.map((q, idx) => (
          <div key={q.id} className="card-surface p-6">
            <p className="font-semibold mb-4">{idx + 1}. {q.question_text}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {q.options.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => saveAnswer(q.id, opt.key)}
                  className={`text-left px-4 py-2.5 rounded-lg border text-sm ${
                    answers[String(q.id)] === opt.key ? "bg-brandCyan/20 border-brandCyan font-semibold" : "border-navy/15 dark:border-white/15"
                  }`}
                >
                  <strong>{opt.key}.</strong> {opt.text}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

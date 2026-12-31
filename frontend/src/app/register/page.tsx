"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", full_name: "", password: "", target_bcs: "47th BCS" });
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/auth/register/", { method: "POST", body: JSON.stringify(form) });
      router.push("/login");
    } catch {
      setError("রেজিস্ট্রেশন সম্পন্ন হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।");
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card-surface p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Register — BCS1Minutes</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <input required placeholder="পূর্ণ নাম" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-navy/20 dark:border-white/20 bg-transparent" />
          <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-navy/20 dark:border-white/20 bg-transparent" />
          <input type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-navy/20 dark:border-white/20 bg-transparent" />
          <input type="password" required minLength={8} placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-navy/20 dark:border-white/20 bg-transparent" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="w-full py-2.5 rounded-lg bg-brandYellow text-navy font-bold">অ্যাকাউন্ট খুলুন</button>
        </form>
      </div>
    </div>
  );
}

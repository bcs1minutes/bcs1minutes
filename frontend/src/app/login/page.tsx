"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, setTokens } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const data = await apiFetch<{ access: string; refresh: string }>("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setTokens(data.access, data.refresh);
      router.push("/dashboard");
    } catch {
      setError("ইমেইল বা পাসওয়ার্ড সঠিক নয়।");
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card-surface p-8">
        <h1 className="text-2xl font-bold mb-6 text-center">Login — BCS1Minutes</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-2.5 rounded-lg border border-navy/20 dark:border-white/20 bg-transparent" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-2.5 rounded-lg border border-navy/20 dark:border-white/20 bg-transparent" />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="w-full py-2.5 rounded-lg bg-navy text-white dark:bg-brandYellow dark:text-navy font-bold">লগইন করুন</button>
        </form>
        <p className="text-sm text-center mt-4 text-navy/65 dark:text-white/65">
          অ্যাকাউন্ট নেই? <Link href="/register" className="text-brandCyan font-semibold">Register</Link>
        </p>
      </div>
    </div>
  );
}

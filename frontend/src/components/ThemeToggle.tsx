"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("bcs_theme") === "dark";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("bcs_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
      title={dark ? "Light mode" : "Dark mode"}
      className="w-9 h-9 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 text-white flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/60"
    >
      {mounted ? (
        dark ? (
          <Sun className="w-4 h-4 text-[#FFD54A]" />
        ) : (
          <Moon className="w-4 h-4 text-[#43C6DB]" />
        )
      ) : (
        <span className="w-4 h-4" />
      )}
    </button>
  );
}

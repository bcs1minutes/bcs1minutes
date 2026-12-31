"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, BookOpen, Compass, CheckSquare, ClipboardList, Info } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "হোম", icon: Compass },
  { href: "/subjects", label: "বিষয়সমূহ", icon: BookOpen },
  { href: "/practice", label: "অনুশীলন", icon: CheckSquare },
  { href: "/model-tests", label: "মডেল টেস্ট", icon: ClipboardList },
  { href: "/about", label: "আমাদের সম্পর্কে", icon: Info },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/subjects") return pathname.startsWith("/subjects") || pathname.startsWith("/lessons");
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#101827]/95 backdrop-blur-md text-white border-b border-white/10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/60 rounded-xl pr-2"
        >
          <span className="w-9 h-9 rounded-xl bg-[#FFD54A] text-[#101827] flex items-center justify-center font-english font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform">
            B1
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-english font-extrabold text-lg tracking-tight text-white">
              BCS<span className="text-[#43C6DB]">1</span>Minutes
            </span>
            <span className="text-[10px] text-slate-300 tracking-wide mt-0.5 hidden sm:block">
              স্মার্ট বিসিএস প্রস্তুতি
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="প্রধান মেনু" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? "text-[#FFD54A] bg-white/10"
                    : "text-slate-200 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-3.5 right-3.5 -bottom-[11px] h-[2.5px] rounded-full bg-[#FFD54A]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-medium text-slate-100 border border-white/15 hover:border-[#43C6DB] hover:text-[#43C6DB] transition-all duration-150"
          >
            লগইন
          </Link>
          <Link
            href="/register"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold bg-[#FFD54A] text-[#101827] hover:brightness-95 shadow-sm transition-all duration-150"
          >
            ফ্রি শুরু করুন
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden w-9 h-9 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
            aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-[#101827] border-t border-white/10 px-4 py-4 space-y-1.5 shadow-xl">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-[#FFD54A]/15 text-[#FFD54A] border border-[#FFD54A]/30"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
          <div className="grid grid-cols-2 gap-2.5 pt-3 mt-2 border-t border-white/10">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="text-center py-2.5 rounded-xl border border-white/20 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              লগইন
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="text-center py-2.5 rounded-xl bg-[#FFD54A] text-[#101827] font-bold text-sm hover:brightness-95 transition"
            >
              রেজিস্টার
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

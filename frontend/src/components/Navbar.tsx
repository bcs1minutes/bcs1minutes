"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  BookOpen,
  Home,
  CheckSquare,
  ClipboardList,
  Info,
  ChevronRight,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "হোম", icon: Home },
  { href: "/subjects", label: "বিষয়সমূহ", icon: BookOpen },
  { href: "/practice", label: "অনুশীলন", icon: CheckSquare },
  { href: "/model-tests", label: "মডেল টেস্ট", icon: ClipboardList },
  { href: "/about", label: "আমাদের সম্পর্কে", icon: Info },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const touchStartY = useRef<number | null>(null);
  const lastScrollY = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      // Keep navbar visible near top or while mobile menu is open
      if (open || currentY < 72) {
        setHidden(false);
        lastScrollY.current = currentY;
        return;
      }
      const diff = currentY - lastScrollY.current;
      // Ignore tiny micro-scrolls for smooth UX
      if (diff > 6) {
        setHidden(true);
      } else if (diff < -6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  // Reset visibility when navigating between routes
  useEffect(() => {
    setHidden(false);
    lastScrollY.current = 0;
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/subjects") return pathname.startsWith("/subjects") || pathname.startsWith("/lessons");
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-[#101827]/95 backdrop-blur-md text-white border-b border-white/10 shadow-sm transition-transform duration-300 ease-out will-change-transform ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Lockup with Custom Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-[#43C6DB]/60 rounded-xl pr-2"
        >
          <span className="w-10 h-10 rounded-full bg-white p-0.5 shadow-sm ring-1 ring-white/20 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
            <Image
              src="/images/logo.png"
              alt="BCS1Minutes Logo"
              width={40}
              height={40}
              priority
              className="w-full h-full object-contain rounded-full"
            />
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
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? "text-[#FFD54A] bg-white/10"
                    : "text-slate-200 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-3.5 h-3.5 opacity-80" />
                <span>{item.label}</span>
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

      {/* Compact Swipe-to-Dismiss Mobile Drawer */}
      {open && (
        <div
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0].clientY;
          }}
          onTouchMove={(e) => {
            if (touchStartY.current === null) return;
            const delta = e.touches[0].clientY - touchStartY.current;
            if (delta < 0) setDragOffset(delta);
          }}
          onTouchEnd={() => {
            if (dragOffset < -50) setOpen(false);
            setDragOffset(0);
            touchStartY.current = null;
          }}
          style={{
            transform: dragOffset < 0 ? `translateY(${dragOffset}px)` : undefined,
          }}
          className="md:hidden bg-[#0F172A] border-t border-white/10 px-3.5 pt-2 pb-3.5 space-y-1.5 shadow-2xl transition-transform duration-150"
        >
          {/* Swipe handle indicator */}
          <div className="flex justify-center pb-1">
            <span className="w-10 h-1 rounded-full bg-white/25" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-[#FFD54A]/15 text-[#FFD54A] border border-[#FFD54A]/35 shadow-sm"
                      : "text-slate-200 border border-transparent hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        active
                          ? "bg-[#FFD54A] text-[#101827]"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                    </span>
                    <span className={active ? "font-bold" : ""}>{item.label}</span>
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#FFD54A]" : "text-slate-500"
                    }`}
                  />
                </Link>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2.5 mt-1 border-t border-white/10">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="text-center py-2 rounded-xl bg-white/5 border border-white/20 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition"
            >
              লগইন
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="text-center py-2 rounded-xl bg-[#FFD54A] text-[#101827] font-bold text-xs sm:text-sm shadow-sm hover:brightness-95 transition"
            >
              রেজিস্টার
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

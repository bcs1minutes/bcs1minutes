import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";

function FacebookLogo() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z" />
    </svg>
  );
}

function YouTubeLogo() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4L15.8 12l-6.2 3.6z" />
    </svg>
  );
}

function InstagramLogo() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand with Custom Logo */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="w-11 h-11 rounded-full bg-white p-0.5 shadow-sm ring-1 ring-white/20 flex items-center justify-center overflow-hidden shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="BCS1Minutes Logo"
                  width={44}
                  height={44}
                  className="w-full h-full object-contain rounded-full"
                />
              </span>
              <span className="font-english font-extrabold text-xl text-white tracking-tight">
                BCS<span className="text-[#43C6DB]">1</span>Minutes
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-xs">
              প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক। প্রাথমিক, লিখিত ও ভাইভা পরীক্ষার জন্য সহজ বাংলায় গোছানো ফ্রি লার্নিং প্ল্যাটফর্ম।
            </p>
            <a
              href="mailto:bcs1minutes@gmail.com"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#43C6DB] hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>bcs1minutes@gmail.com</span>
            </a>
          </div>

          {/* Learning */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4 uppercase tracking-wider">প্ল্যাটফর্ম</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/subjects" className="text-slate-300 hover:text-[#FFD54A] transition">
                  সকল বিষয়সমূহ
                </Link>
              </li>
              <li>
                <Link
                  href="/lessons/constitution-of-bangladesh"
                  className="text-slate-300 hover:text-[#FFD54A] transition"
                >
                  বাংলাদেশ বিষয়াবলি (সংবিধান)
                </Link>
              </li>
              <li>
                <Link href="/practice" className="text-slate-300 hover:text-[#FFD54A] transition">
                  MCQ অনুশীলন
                </Link>
              </li>
              <li>
                <Link href="/model-tests" className="text-slate-300 hover:text-[#FFD54A] transition">
                  মডেল টেস্ট
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-slate-300 hover:text-[#FFD54A] transition">
                  স্টুডেন্ট ড্যাশবোর্ড
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4 uppercase tracking-wider">তথ্য ও সহায়তা</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-slate-300 hover:text-[#FFD54A] transition">
                  আমাদের সম্পর্কে
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-300 hover:text-[#FFD54A] transition">
                  যোগাযোগ
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-slate-300 hover:text-[#FFD54A] transition">
                  প্রাইভেসি পলিসি
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-300 hover:text-[#FFD54A] transition">
                  শর্তাবলি
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Community (compact icon row, Admin Panel link removed) */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4 uppercase tracking-wider">যুক্ত থাকুন</h3>
            <div className="flex items-center gap-2.5">
              <a
                href="https://www.youtube.com/@BCS1Minutes"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                title="YouTube — @BCS1Minutes"
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-red-600 border border-white/10 hover:border-red-500 text-red-400 hover:text-white flex items-center justify-center transition-all duration-150"
              >
                <YouTubeLogo />
              </a>
              <a
                href="https://www.facebook.com/bcs1minutes"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                title="Facebook — bcs1minutes"
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-blue-600 border border-white/10 hover:border-blue-500 text-blue-400 hover:text-white flex items-center justify-center transition-all duration-150"
              >
                <FacebookLogo />
              </a>
              <a
                href="https://www.instagram.com/bcs1minutes/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Instagram — @bcs1minutes"
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 border border-white/10 hover:border-pink-500 text-pink-400 hover:text-white flex items-center justify-center transition-all duration-150"
              >
                <InstagramLogo />
              </a>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              নিয়মিত আপডেট ও শর্ট ভিডিও পেতে যুক্ত থাকুন।
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} BCS1Minutes.com — সর্বস্বত্ব সংরক্ষিত।</span>
          <a
            href="mailto:bcs1minutes@gmail.com"
            className="text-slate-300 hover:text-[#43C6DB] transition"
          >
            bcs1minutes@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}

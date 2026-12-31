import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#101827] text-slate-300 mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#FFD54A] text-[#101827] flex items-center justify-center font-english font-extrabold text-sm">
                B1
              </span>
              <span className="font-english font-extrabold text-xl text-white tracking-tight">
                BCS<span className="text-[#43C6DB]">1</span>Minutes
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-xs">
              প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক। প্রাথমিক, লিখিত ও ভাইভা পরীক্ষার জন্য সহজ বাংলায় গোছানো ফ্রি লার্নিং প্ল্যাটফর্ম।
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#43C6DB]">
              <Mail className="w-3.5 h-3.5" />
              <span>support@bcs1minutes.com</span>
            </div>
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

          {/* Community */}
          <div>
            <h3 className="text-white font-bold text-sm mb-4 uppercase tracking-wider">যুক্ত থাকুন</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#43C6DB] transition"
                >
                  Facebook Page <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#43C6DB] transition"
                >
                  YouTube Channel <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <Link href="/admin" className="text-slate-300 hover:text-[#FFD54A] transition">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} BCS1Minutes.com — সর্বস্বত্ব সংরক্ষিত।</span>
          <span>বাংলাদেশের শিক্ষার্থীদের জন্য ভালোবাসায় নির্মিত 🇧🇩</span>
        </div>
      </div>
    </footer>
  );
}

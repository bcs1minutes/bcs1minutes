import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="card-surface p-10">
        <div className="font-english text-6xl font-extrabold text-[#FFD54A] drop-shadow-sm mb-3">
          404
        </div>
        <h1 className="text-2xl font-bold text-[#101827] dark:text-white mb-2">
          পৃষ্ঠাটি পাওয়া যায়নি
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-7">
          আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি হয়তো সরানো হয়েছে বা লিংকটি সঠিক নয়।
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-navy">
            <ArrowLeft className="w-4 h-4" /> হোমপেজে ফিরুন
          </Link>
          <Link href="/subjects" className="btn-secondary">
            <BookOpen className="w-4 h-4" /> বিষয়সমূহ
          </Link>
        </div>
      </div>
    </div>
  );
}

import { Megaphone } from "lucide-react";

export default function AdSlot({ label = "বিজ্ঞাপন" }: { label?: string }) {
  return (
    <aside
      aria-label={label}
      className="my-8 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/[0.03] px-5 py-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left min-h-[82px]"
    >
      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center shrink-0">
        <Megaphone className="w-4 h-4 text-slate-500 dark:text-slate-400" />
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label} · Google AdSense Slot
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          অ্যাডমিন সেটিংস থেকে এই বিজ্ঞাপন স্পেসটি সহজেই নিয়ন্ত্রণ বা বন্ধ করা যাবে।
        </p>
      </div>
    </aside>
  );
}

import {
  BookOpen,
  Brain,
  Calculator,
  Cpu,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  MapPin,
  Scale,
  type LucideIcon,
} from "lucide-react";

interface IconStyle {
  icon: LucideIcon;
  bg: string;
  color: string;
  ring: string;
  accentBar: string;
  bannerGradient: string;
  coverImage: string;
  cardOverlay: string;
}

const SUBJECT_ICON_MAP: Record<string, IconStyle> = {
  "bangladesh-affairs": {
    icon: Landmark,
    bg: "bg-emerald-50 dark:bg-emerald-500/15",
    color: "text-emerald-700 dark:text-emerald-400",
    ring: "border-emerald-200/80 dark:border-emerald-500/30",
    accentBar: "from-emerald-500 to-teal-500",
    bannerGradient: "from-[#101827] via-[#13322f] to-[#101827]",
    coverImage: "/images/bangladesh-constitution.jpg",
    cardOverlay: "from-[#06241f]/90 via-[#0d2f2b]/75 to-[#101827]/90",
  },
  "bangla-language-literature": {
    icon: BookOpen,
    bg: "bg-cyan-50 dark:bg-[#43C6DB]/15",
    color: "text-[#0E6B7A] dark:text-[#43C6DB]",
    ring: "border-cyan-200/80 dark:border-[#43C6DB]/30",
    accentBar: "from-[#43C6DB] to-sky-500",
    bannerGradient: "from-[#101827] via-[#142d3e] to-[#101827]",
    coverImage: "/images/hero-bcs.jpg",
    cardOverlay: "from-[#0c2635]/92 via-[#0f3447]/78 to-[#101827]/92",
  },
  "english-language-literature": {
    icon: Languages,
    bg: "bg-indigo-50 dark:bg-indigo-500/15",
    color: "text-indigo-700 dark:text-indigo-300",
    ring: "border-indigo-200/80 dark:border-indigo-500/30",
    accentBar: "from-indigo-500 to-blue-500",
    bannerGradient: "from-[#101827] via-[#1d2244] to-[#101827]",
    coverImage: "/images/hero-bcs.jpg",
    cardOverlay: "from-[#171a3b]/92 via-[#202652]/78 to-[#101827]/92",
  },
  "international-affairs": {
    icon: Globe2,
    bg: "bg-sky-50 dark:bg-sky-500/15",
    color: "text-sky-700 dark:text-sky-400",
    ring: "border-sky-200/80 dark:border-sky-500/30",
    accentBar: "from-sky-500 to-[#43C6DB]",
    bannerGradient: "from-[#101827] via-[#13293f] to-[#101827]",
    coverImage: "/images/bangladesh-constitution.jpg",
    cardOverlay: "from-[#0a223a]/92 via-[#10304f]/78 to-[#101827]/92",
  },
  "general-science": {
    icon: FlaskConical,
    bg: "bg-violet-50 dark:bg-violet-500/15",
    color: "text-violet-700 dark:text-violet-300",
    ring: "border-violet-200/80 dark:border-violet-500/30",
    accentBar: "from-violet-500 to-purple-500",
    bannerGradient: "from-[#101827] via-[#251c3d] to-[#101827]",
    coverImage: "/images/hero-bcs.jpg",
    cardOverlay: "from-[#211338]/92 via-[#2d1c4a]/78 to-[#101827]/92",
  },
  "computer-ict": {
    icon: Cpu,
    bg: "bg-teal-50 dark:bg-cyan-500/15",
    color: "text-teal-700 dark:text-cyan-300",
    ring: "border-teal-200/80 dark:border-cyan-500/30",
    accentBar: "from-cyan-500 to-[#43C6DB]",
    bannerGradient: "from-[#101827] via-[#122d37] to-[#101827]",
    coverImage: "/images/hero-bcs.jpg",
    cardOverlay: "from-[#092730]/92 via-[#0f3842]/78 to-[#101827]/92",
  },
  "mathematical-reasoning": {
    icon: Calculator,
    bg: "bg-amber-50 dark:bg-[#FFD54A]/15",
    color: "text-amber-700 dark:text-[#FFD54A]",
    ring: "border-amber-200/80 dark:border-[#FFD54A]/30",
    accentBar: "from-[#FFD54A] to-amber-500",
    bannerGradient: "from-[#101827] via-[#2c2516] to-[#101827]",
    coverImage: "/images/hero-bcs.jpg",
    cardOverlay: "from-[#2b2009]/92 via-[#38290d]/76 to-[#101827]/92",
  },
  "mental-ability": {
    icon: Brain,
    bg: "bg-rose-50 dark:bg-rose-500/15",
    color: "text-rose-700 dark:text-rose-300",
    ring: "border-rose-200/80 dark:border-rose-500/30",
    accentBar: "from-rose-500 to-pink-500",
    bannerGradient: "from-[#101827] via-[#2f1a29] to-[#101827]",
    coverImage: "/images/hero-bcs.jpg",
    cardOverlay: "from-[#301222]/92 via-[#40182e]/78 to-[#101827]/92",
  },
  "geography-environment": {
    icon: MapPin,
    bg: "bg-emerald-50 dark:bg-teal-500/15",
    color: "text-emerald-700 dark:text-teal-300",
    ring: "border-emerald-200/80 dark:border-teal-500/30",
    accentBar: "from-teal-500 to-emerald-500",
    bannerGradient: "from-[#101827] via-[#14302d] to-[#101827]",
    coverImage: "/images/bangladesh-constitution.jpg",
    cardOverlay: "from-[#0a2923]/92 via-[#103830]/76 to-[#101827]/92",
  },
  "ethics-good-governance": {
    icon: Scale,
    bg: "bg-slate-100 dark:bg-white/10",
    color: "text-slate-700 dark:text-slate-200",
    ring: "border-slate-200 dark:border-white/15",
    accentBar: "from-slate-500 to-[#43C6DB]",
    bannerGradient: "from-[#101827] via-[#1d2738] to-[#101827]",
    coverImage: "/images/bangladesh-constitution.jpg",
    cardOverlay: "from-[#141c2b]/92 via-[#1e2a3f]/78 to-[#101827]/92",
  },
};

const DEFAULT_STYLE: IconStyle = {
  icon: BookOpen,
  bg: "bg-cyan-50 dark:bg-[#43C6DB]/15",
  color: "text-[#0E6B7A] dark:text-[#43C6DB]",
  ring: "border-cyan-200/80 dark:border-[#43C6DB]/30",
  accentBar: "from-[#43C6DB] to-[#FFD54A]",
  bannerGradient: "from-[#101827] via-[#162338] to-[#101827]",
  coverImage: "/images/hero-bcs.jpg",
  cardOverlay: "from-[#101827]/92 via-[#162338]/78 to-[#101827]/92",
};

export function getSubjectMeta(slug?: string): IconStyle {
  if (!slug) return DEFAULT_STYLE;
  return SUBJECT_ICON_MAP[slug] || DEFAULT_STYLE;
}

export function SubjectIcon({
  slug,
  size = "md",
  className = "",
}: {
  slug?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const style = getSubjectMeta(slug);
  const Icon = style.icon;

  if (size === "xs") {
    return <Icon className={`w-3.5 h-3.5 shrink-0 ${className}`} />;
  }

  const boxSizes = {
    sm: "w-9 h-9 rounded-xl",
    md: "w-11 h-11 rounded-xl",
    lg: "w-16 h-16 rounded-2xl",
  };
  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-8 h-8",
  };

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 border ${style.ring} ${style.bg} ${style.color} ${boxSizes[size]} ${className}`}
    >
      <Icon className={iconSizes[size]} />
    </span>
  );
}

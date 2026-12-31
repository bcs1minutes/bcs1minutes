import type { Metadata } from "next";
import { Inter, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "BCS1Minutes — সহজ, গোছানো ও স্মার্ট বিসিএস প্রস্তুতি",
    template: "%s | BCS1Minutes",
  },
  description:
    "প্রাথমিক, লিখিত ও ভাইভা পরীক্ষার জন্য সহজ বাংলায় গোছানো বিসিএস প্রস্তুতি প্ল্যাটফর্ম: অধ্যায়ভিত্তিক নোট, শর্টকাট, ভিডিও ক্লাস, MCQ অনুশীলন এবং মডেল টেস্ট।",
  icons: {
    icon: [{ url: "/images/logo.png", type: "image/png" }],
    apple: [{ url: "/images/logo.png", type: "image/png" }],
  },
  openGraph: {
    title: "BCS1Minutes — Complete BCS Preparation Platform",
    description: "অধ্যায়ভিত্তিক নোট, শর্টকাট, ভিডিও ক্লাস, MCQ অনুশীলন এবং মডেল টেস্ট।",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "/images/logo.png", width: 512, height: 512, alt: "BCS1Minutes Logo" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="bn"
      className={`${notoSansBengali.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('bcs_theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-[#F5F3ED] text-[#101827] dark:bg-[#0B1120] dark:text-[#F5F3ED]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

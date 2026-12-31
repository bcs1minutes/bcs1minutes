import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BCS1Minutes — প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক।",
  description:
    "প্রাথমিক, লিখিত ও ভাইভা পরীক্ষার জন্য সহজ বাংলায় গোছানো বিসিএস প্রস্তুতি প্ল্যাটফর্ম: অধ্যায়ভিত্তিক নোট, শর্টকাট, ভিডিও ক্লাস, MCQ অনুশীলন এবং মডেল টেস্ট।",
  openGraph: {
    title: "BCS1Minutes — Complete BCS Preparation Platform",
    description: "প্রতিদিন একটু একটু করে, বিসিএস প্রস্তুতি সম্পূর্ণ হোক।",
    type: "website",
    locale: "bn_BD",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('bcs_theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-[#F5F3ED] text-[#101827] dark:bg-[#101827] dark:text-[#F5F3ED]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import LessonClient from "./LessonClient";
import type { LessonDetail } from "@/lib/types";

const API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000/api/v1";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

async function fetchLessonForSEO(slug: string): Promise<LessonDetail | null> {
  try {
    const res = await fetch(`${API_BASE}/learning/lessons/${encodeURIComponent(slug)}/`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as LessonDetail;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await fetchLessonForSEO(slug);

  if (!lesson) {
    return {
      title: "Lesson Not Found",
      description: "এই পাঠটি খুঁজে পাওয়া যায়নি।",
    };
  }

  const rawTitle = lesson.seo_title || lesson.title;
  const cleanTitle = rawTitle.replace(/\s*\|\s*BCS1Minutes\s*$/i, "").trim();
  const title = cleanTitle;
  const description = lesson.seo_description || lesson.summary || lesson.title;
  const canonical = `${SITE_URL}/lessons/${lesson.slug}`;
  const ogImage =
    lesson.subject_slug === "bangladesh-affairs"
      ? `${SITE_URL}/images/bangladesh-constitution.jpg`
      : `${SITE_URL}/images/hero-bcs.jpg`;

  return {
    title: { absolute: `${cleanTitle} | BCS1Minutes` },
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: "BCS1Minutes",
      locale: "bn_BD",
      publishedTime: lesson.updated_at,
      modifiedTime: lesson.updated_at,
      images: [{ url: ogImage, width: 1200, height: 630, alt: lesson.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = await fetchLessonForSEO(slug);

  const jsonLd = lesson
    ? {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: lesson.seo_title || lesson.title,
        headline: lesson.title,
        description: lesson.seo_description || lesson.summary,
        educationalLevel: "BCS Competitive Exam",
        inLanguage: lesson.subject_slug === "english-language-literature" ? "en" : "bn",
        dateModified: lesson.updated_at,
        provider: {
          "@type": "Organization",
          name: "BCS1Minutes",
          url: SITE_URL,
          logo: `${SITE_URL}/images/logo.png`,
        },
        url: `${SITE_URL}/lessons/${lesson.slug}`,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <LessonClient />
    </>
  );
}

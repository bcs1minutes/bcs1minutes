import type { MetadataRoute } from "next";

const API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000/api/v1";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bcs1minutes.com";
  const staticRoutes = [
    "",
    "/subjects",
    "/practice",
    "/model-tests",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  try {
    const [subRes, lesRes] = await Promise.all([
      fetch(`${API_BASE}/learning/subjects/`, { cache: "no-store" }),
      fetch(`${API_BASE}/learning/lessons/`, { cache: "no-store" }),
    ]);
    if (subRes.ok) {
      const subData = await subRes.json();
      for (const s of subData.results || []) {
        entries.push({
          url: `${siteUrl}/subjects/${s.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.85,
        });
      }
    }
    if (lesRes.ok) {
      const lesData = await lesRes.json();
      for (const l of lesData.results || []) {
        entries.push({
          url: `${siteUrl}/lessons/${l.slug}`,
          lastModified: l.updated_at ? new Date(l.updated_at) : new Date(),
          changeFrequency: "weekly",
          priority: 0.9,
        });
      }
    }
  } catch {
    // Backend unavailable at build time; static routes still emitted cleanly.
  }

  return entries;
}

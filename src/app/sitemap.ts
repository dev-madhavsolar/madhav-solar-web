import type { MetadataRoute } from "next";

import { SITE_URL } from "@/config/site";
import { getSitemapEntries } from "@/lib/api/public";
import { absoluteUrl } from "@/lib/seo";

// Picks up anything published in the admin panel without waiting for a redeploy.
export const revalidate = 3600;

const STATIC_ROUTES: {
  path: string;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
}[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/solar-panel-cleaning-robot", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about-us", priority: 0.7, changeFrequency: "monthly" },
  { path: "/contact-us", priority: 0.7, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products, posts, gallery } = await getSitemapEntries();

  const absoluteImages = (images: string[]) => images.map(absoluteUrl);

  return [
    // No lastModified on static pages: stamping them with the build time on every
    // deploy teaches Google to ignore lastmod, including the real dates below.
    ...STATIC_ROUTES.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      priority: route.priority,
      changeFrequency: route.changeFrequency,
    })),
    // Listed only while they have content. An empty listing is a thin page.
    ...(gallery.length
      ? [
          {
            url: `${SITE_URL}/gallery`,
            priority: 0.7,
            changeFrequency: "weekly" as const,
            images: absoluteImages(gallery.map((item) => item.url)),
          },
        ]
      : []),
    ...(posts.length
      ? [{ url: `${SITE_URL}/blog`, priority: 0.7, changeFrequency: "weekly" as const }]
      : []),
    ...categories.map((category) => ({
      url: `${SITE_URL}/products/category/${category.slug}`,
      lastModified: new Date(category.updatedAt),
      priority: 0.8,
      changeFrequency: "weekly" as const,
      images: absoluteImages(category.images),
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}/products/${product.slug}`,
      lastModified: new Date(product.updatedAt),
      priority: 0.8,
      changeFrequency: "monthly" as const,
      images: absoluteImages(product.images),
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      priority: 0.6,
      changeFrequency: "yearly" as const,
      images: absoluteImages(post.images),
    })),
  ];
}

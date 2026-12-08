import type { MetadataRoute } from "next";
import { ACADEMY_CONFIG } from "@/config/academy";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: ACADEMY_CONFIG.brand.domain,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${ACADEMY_CONFIG.brand.domain}/enroll`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${ACADEMY_CONFIG.brand.domain}/privacy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${ACADEMY_CONFIG.brand.domain}/terms`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${ACADEMY_CONFIG.brand.domain}/refund`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}

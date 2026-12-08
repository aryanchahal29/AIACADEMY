import type { MetadataRoute } from "next";
import { ACADEMY_CONFIG } from "@/config/academy";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${ACADEMY_CONFIG.brand.domain}/sitemap.xml`,
  };
}

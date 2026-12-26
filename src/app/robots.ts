import type { MetadataRoute } from "next";
import { getSite } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  const { domain } = getSite().meta;
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/setup", "/api/"] },
    sitemap: domain ? new URL("/sitemap.xml", domain).href : undefined,
  };
}

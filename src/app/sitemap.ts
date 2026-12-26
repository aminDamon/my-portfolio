import type { MetadataRoute } from "next";
import { getSite } from "@/content/site";

const PATHS = ["/", "/tools/generator", "/tools/hash", "/tools/uuid", "/tools/orbit", "/tools/snake"];

export default function sitemap(): MetadataRoute.Sitemap {
  const { domain } = getSite().meta;
  return domain ? PATHS.map((path) => ({ url: new URL(path, domain).href })) : [];
}

import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    {
      url: `${site.url}/playground`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${site.url}/engine`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/knowledge`, changeFrequency: "monthly", priority: 0.6 },
  ];
}

import type { MetadataRoute } from "next";

const baseUrl = "https://proyecto-ebusiness-analitica-web.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/informacion", "/reclamaciones"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
    priority: path === "" ? 1 : 0.5
  }));
}

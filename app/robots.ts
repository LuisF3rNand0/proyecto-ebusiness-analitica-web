import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard"] },
    sitemap: "https://proyecto-ebusiness-analitica-web.vercel.app/sitemap.xml"
  };
}

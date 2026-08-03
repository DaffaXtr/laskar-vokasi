import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://laskarvokasi.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about-lasvok", "/signin"],
        disallow: ["/dashboard/", "/admin/", "/siber/", "/pk/", "/complete-profile", "/change-password"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

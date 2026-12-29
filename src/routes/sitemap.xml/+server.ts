import { PUBLIC_SITE_URL } from "$app/env/public";
import { mainNavigation } from "#lib/navigation.js";
import type { RequestHandler } from "./$types.js";

export const GET: RequestHandler = () => {
  const urls = mainNavigation
    .map((item) => {
      const loc = item.href === "/" ? `${PUBLIC_SITE_URL}/` : `${PUBLIC_SITE_URL}${item.href}`;
      return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${item.href === "/" ? "1.0" : "0.7"}</priority>\n  </url>`;
    })
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=0, must-revalidate",
      },
    },
  );
};

import { PUBLIC_SITE_URL } from "$app/env/public";
import type { RequestHandler } from "./$types.js";

export const GET: RequestHandler = () => {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${PUBLIC_SITE_URL}/sitemap.xml\n`, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
};

import { defineEnvVars } from "@sveltejs/kit/env";

const DEFAULT_SITE_URL = "https://sveltekit-opal-nu.vercel.app";

export const variables = defineEnvVars({
  PUBLIC_SITE_URL: {
    public: true,
    description:
      "URL pública del sitio para canonical, Open Graph, sitemap y robots. Si está vacía se usa la URL de producción actual.",
    schema: (value) => {
      const raw = value?.trim() || DEFAULT_SITE_URL;
      let url: URL;
      try {
        url = new URL(raw);
      } catch {
        throw new Error("PUBLIC_SITE_URL debe ser una URL válida con http o https.");
      }
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("PUBLIC_SITE_URL solo admite http o https.");
      }
      return url.href.replace(/\/$/, "");
    },
  },
});

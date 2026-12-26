import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import type { AstroIntegration } from "astro";
import { defineConfig } from "astro/config";

// The build puts everything inside dist/, so the container needs no node_modules. Only the build: some
// packages stop working in the dev server this way.
const selfContainedServer: AstroIntegration = {
  name: "self-contained-server",
  hooks: {
    "astro:config:setup": ({ command, updateConfig }) => {
      if (command === "build") {
        updateConfig({ vite: { ssr: { noExternal: true } } });
      }
    },
  },
};

export default defineConfig({
  site: "https://ianram0s.dev",
  // Pages are built once. A route that needs the server says so with `prerender = false`.
  output: "static",
  adapter: node({ mode: "standalone" }),
  i18n: { defaultLocale: "en", locales: ["en", "pt", "fr"] },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "en", locales: { en: "en", pt: "pt", fr: "fr" } },
    }),
    selfContainedServer,
  ],
  // Styles and scripts stay in files, so the security policy can refuse anything inline.
  build: { inlineStylesheets: "never" },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});

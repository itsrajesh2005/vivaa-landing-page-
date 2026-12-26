import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { leadHandler } from "./server/leads.mjs";
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  const api = (server) => server.middlewares.use("/api/leads", leadHandler);
  const base = process.env.VITE_SITE_URL?.replace(/\/$/, "");
  return {
    plugins: [
      tailwindcss(),
      {
        name: "lead-service",
        configureServer(server) {
          api(server);
        },
        configurePreviewServer(server) {
          api(server);
        },
        transformIndexHtml() {
          return base
            ? [
                { tag: "link", attrs: { rel: "canonical", href: base + "/" } },
                {
                  tag: "meta",
                  attrs: { property: "og:url", content: base + "/" },
                },
                {
                  tag: "meta",
                  attrs: {
                    property: "og:image",
                    content: base + "/images/vivaa-hero-elevation.webp",
                  },
                },
              ]
            : [];
        },
      },
    ],
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "**/.git/**",
          "**/.private/**",
          "**/*.sqlite*",
        ],
      },
    },
  };
});

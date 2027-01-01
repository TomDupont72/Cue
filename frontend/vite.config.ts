import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// eslint-disable-next-line path/only-absolute-imports -- Vite creates the @ alias after loading this config.
import common from "./src/i18n/locales/fr/common.json" with { type: "json" };

const themeColor = "#08060d";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "cue-page-metadata",
      transformIndexHtml: () => [
        { tag: "title", children: common.app.name },
        { tag: "meta", attrs: { name: "description", content: common.app.description } },
        { tag: "meta", attrs: { name: "apple-mobile-web-app-title", content: common.app.name } }
      ]
    },
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico"],
      includeManifestIcons: false,
      manifest: {
        id: "/",
        name: common.app.name,
        short_name: common.app.name,
        description: common.app.shortDescription,
        lang: "fr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: themeColor,
        theme_color: themeColor,
        categories: ["entertainment", "lifestyle"],
        prefer_related_applications: false,
        icons: [
          {
            src: "pwa-64x64.png",
            sizes: "64x64",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "maskable-icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable"
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,woff2}"],
        navigateFallbackDenylist: [/^\/api(?:\/|$)/]
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  }
});

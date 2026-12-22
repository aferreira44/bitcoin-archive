import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 8080,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 8081,
    strictPort: true,
  },
  resolve: { tsconfigPaths: true },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: "ui", test: /node_modules[\\/](lucide-react|@radix-ui)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      pages: [
        { path: "/" },
        { path: "/people" },
        { path: "/bips" },
        { path: "/glossary" },
        { path: "/compare" },
        { path: "/sources" },
        { path: "/bookmarks" },
      ],
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        failOnError: true,
      },
    }),
    viteReact(),
  ],
});

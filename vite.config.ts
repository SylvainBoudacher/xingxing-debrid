import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
/// <reference types="vitest" />

const host = process.env.TAURI_DEV_HOST;

// https://vite.dev/config/
export default defineConfig(async () => ({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1000,
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },

  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      include: ["src/lib/**"],
      exclude: ["src/lib/queryClient.ts", "src/lib/useAppInit.ts", "src/lib/useDebridActions.ts"],
    },
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
    // Proxy dev pour la preview navigateur : C411 n'autorise pas le CORS.
    // Utilisé uniquement quand devTauriShim est actif (voir c411.ts).
    proxy: {
      "/c411-proxy": {
        target: "https://c411.org",
        changeOrigin: true,
        rewrite: (p: string) => p.replace(/^\/c411-proxy/, ""),
      },
      "/c411-status-proxy": {
        target: "https://status.c411.org",
        changeOrigin: true,
        rewrite: (p: string) => p.replace(/^\/c411-status-proxy/, ""),
      },
      // Jaquettes MangaDex : hotlinking refuse, voir src-tauri/src/manga_cover.rs.
      "/mangadex-covers": {
        target: "https://uploads.mangadex.org",
        changeOrigin: true,
        headers: { "User-Agent": "xingxing-debrid" },
        rewrite: (p: string) => p.replace(/^\/mangadex-covers/, "/covers"),
      },
    },
  },
}));

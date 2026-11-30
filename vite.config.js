import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The dev server proxies /api and /health to FastAPI, so you don't need CORS in development.
const BACKEND = process.env.VITE_BACKEND_URL || "http://localhost:8000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "data-vendor": ["@tanstack/react-query", "axios"],
          icons: ["lucide-react"],
          "ui-vendor": ["react-hot-toast"],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: { "/api": BACKEND, "/health": BACKEND },
  },
});

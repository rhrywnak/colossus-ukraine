/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * The Content-Security-Policy nginx sends on every response (nginx.conf); `vite preview` sends
 * it too, so a page that breaks under it breaks locally first.
 */
export const contentSecurityPolicy = "script-src 'self'; object-src 'none'; base-uri 'none'";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5373,
    proxy: {
      "/api": { target: "http://127.0.0.1:3303" },
    },
  },
  preview: {
    headers: { "Content-Security-Policy": contentSecurityPolicy },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    env: { TZ: "UTC" },
  },
});

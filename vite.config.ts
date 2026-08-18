/**
 * -------------------------------------------------------
 * File Name    : vite.config.ts
 * Description  : Vite bundler configuration for the
 *                AlphaVision Electron + React application.
 * Author       : AlphaVision Team
 * -------------------------------------------------------
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Relative asset URLs, because Electron loads the page from disk.
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { outDir: "out/renderer", emptyOutDir: true },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: process.env.BABYCON_API ?? "https://babycon.demo862k7.workers.dev",
        changeOrigin: true,
        secure: true,
      },
    },
  },
});

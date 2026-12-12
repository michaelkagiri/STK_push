import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const LOCAL = "http://localhost:5000";
const LIVE = "https://stk-push-102i.onrender.com";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: mode === "live" ? LIVE : LOCAL,
        changeOrigin: true,
        secure: true,
      },
    },
  },
}));
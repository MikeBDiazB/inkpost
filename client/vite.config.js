import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the API runs on its own port; the proxy keeps the same addresses as in production.
const api = "http://localhost:5001";

export default defineConfig({
  plugins: [react()],
  define: { __DEMO__: process.env.DEMO === "true" },
  server: { proxy: { "/api": api } },
});

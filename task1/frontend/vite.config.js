import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxies /api/* to the PHP server (php -S localhost:8000 -t backend backend/index.php)
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:8000" } },
});

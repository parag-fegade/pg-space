import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "/" because the site uses real URLs like /room/123 and /admin.
// Upload dist/ to the root of public_html (see README).
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: { outDir: "dist", emptyOutDir: true },
});

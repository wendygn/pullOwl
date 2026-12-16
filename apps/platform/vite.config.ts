import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

/** Static copies of the SPA shell for the public routes the landing page links to. */
function spaRoutes() {
  return {
    name: "spa-routes",
    closeBundle() {
      const out = resolve(import.meta.dirname, "dist");

      for (const route of ["reviews", "signin", "signup"]) {
        const dir = resolve(out, route);

        mkdirSync(dir, { recursive: true });
        copyFileSync(resolve(out, "index.html"), resolve(dir, "index.html"));
      }
    },
  };
}

export default defineConfig({
  envDir: "../..",
  plugins: [tanstackRouter({ target: "react" }), react(), tailwindcss(), spaRoutes()],
});

import { defineConfig } from "vite";
import { existsSync } from "node:fs";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  define: {
    "import.meta.env.HAS_PDF": JSON.stringify(
      existsSync("public/catalogo.pdf"),
    ),
  },
  server: { proxy: { "/api": "http://127.0.0.1:8080" } },
});

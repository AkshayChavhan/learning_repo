import { defineConfig } from "vite";

// esbuild (built into Vite) compiles JSX, so no React plugin is needed.
export default defineConfig({
  esbuild: { jsx: "automatic" },
});

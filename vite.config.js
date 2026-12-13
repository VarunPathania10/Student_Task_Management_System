import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" makes every asset path relative, so the built site works on GitHub Pages
// at https://<user>.github.io/<repository-name>/ whatever the repository is called.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    open: true
  }
});

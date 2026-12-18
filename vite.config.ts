import { defineConfig } from "vite";
export default defineConfig({
  appType: "mpa",
  server: { host: "::", port: 8080, hmr: { overlay: false } },
  publicDir: false
});

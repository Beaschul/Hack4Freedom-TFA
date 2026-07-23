import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The Breez SDK ships a WASM binary loaded via `new URL('...', import.meta.url)`.
// Vite handles this natively for production builds. We exclude the SDK from
// esbuild's dep pre-bundling so the wasm URL isn't mangled in dev mode.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  optimizeDeps: {
    exclude: ["@breeztech/breez-sdk-spark"],
  },
});

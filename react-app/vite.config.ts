import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // allow importing the sibling index.html via ?raw
      allow: [".."],
    },
  },
});

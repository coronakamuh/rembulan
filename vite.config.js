import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  base: "/rembulan/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Pustaka besar dipisah supaya diunduh sekali dan tersimpan di cache HP
        manualChunks: {
          react: ["react", "react-dom"],
          supabase: ["@supabase/supabase-js"],
          radix: ["@radix-ui/react-dialog", "@radix-ui/react-label", "@radix-ui/react-slot"],
        },
      },
    },
  },
});

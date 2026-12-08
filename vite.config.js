import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "/bookstore/" must match your GitHub repository name
export default defineConfig({
  base: "/bookstore/",
  plugins: [react()],
});

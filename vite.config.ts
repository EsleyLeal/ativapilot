import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev full-stack (frontend + /api + Neon): use `vercel dev`.
// `npm run dev` sobe só o frontend (usa dados fictícios de src/lib/mockData).
export default defineConfig({
  plugins: [react()],
});

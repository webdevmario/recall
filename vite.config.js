import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  test: { environment: "jsdom", include: ["test/**/*.test.{js,jsx}"], restoreMocks: true },
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
});

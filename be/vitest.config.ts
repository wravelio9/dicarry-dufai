import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    env: {
      DATABASE_URL: "postgresql://uji:uji@localhost:5432/uji",
      SUPABASE_URL: "http://supabase.uji",
      SUPABASE_PUBLISHABLE_KEY: "publishable-uji",
      SUPABASE_SECRET_KEY: "secret-uji",
    },
  },
});

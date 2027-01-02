import { describe, expect, it } from "vitest";
import { parseEnv } from "../src/validators/env.validator.js";

const validEnv = {
  DATABASE_URL: "postgresql://user:password@localhost:5432/postgres",
  SUPABASE_URL: "http://localhost:54331",
  SUPABASE_PUBLISHABLE_KEY: "publishable-uji",
  SUPABASE_SECRET_KEY: "secret-uji",
};

const messagesOf = (source: NodeJS.ProcessEnv) => {
  return parseEnv(source).error?.issues.map((issue) => issue.message) ?? [];
};

describe("parseEnv", () => {
  it("memakai nilai bawaan saat yang opsional tidak diisi", () => {
    expect(parseEnv(validEnv).data).toEqual({
      ...validEnv,
      PORT: 3000,
      MIDTRANS_IS_PRODUCTION: false,
      ORDER_ACCEPT_MINUTES: 5,
      ORDER_PAYMENT_MINUTES: 2,
      ORDER_PICKUP_MINUTES: 60,
    });
  });

  it("membaca angka dan true dari teks", () => {
    const { data } = parseEnv({
      ...validEnv,
      PORT: "8080",
      ORDER_PAYMENT_MINUTES: " 15 ",
      MIDTRANS_IS_PRODUCTION: "true",
    });

    expect(data?.PORT).toBe(8080);
    expect(data?.ORDER_PAYMENT_MINUTES).toBe(15);
    expect(data?.MIDTRANS_IS_PRODUCTION).toBe(true);
  });

  it("menganggap nilai kosong sama dengan tidak diisi", () => {
    const { data } = parseEnv({ ...validEnv, PORT: "", GEMINI_API_KEY: "  " });

    expect(data?.PORT).toBe(3000);
    expect(data?.GEMINI_API_KEY).toBeUndefined();
  });

  it("menyebutkan semua variabel wajib yang belum diisi", () => {
    expect(messagesOf({ SUPABASE_SECRET_KEY: "" })).toEqual([
      "DATABASE_URL wajib diisi",
      "SUPABASE_URL wajib diisi",
      "SUPABASE_PUBLISHABLE_KEY wajib diisi",
      "SUPABASE_SECRET_KEY wajib diisi",
    ]);
  });

  it.each([
    ["PORT", "abc"],
    ["PORT", "70000"],
    ["ORDER_ACCEPT_MINUTES", "-5"],
    ["ORDER_PICKUP_MINUTES", "1.5"],
    ["MIDTRANS_IS_PRODUCTION", "ya"],
    ["DATABASE_URL", "https://rahasia.example"],
    ["SUPABASE_URL", "rahasia"],
  ])("menolak %s=%s tanpa menampilkan nilainya", (name, value) => {
    const messages = messagesOf({ ...validEnv, [name]: value });

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain(name);
    expect(messages[0]).not.toContain(value);
  });
});

import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { createApp } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { AppError, errorHandler } from "../src/middlewares/error-handler.middleware.js";

const requestWithError = (error: unknown) => {
  const app = express();
  app.get("/uji", async () => {
    throw error;
  });
  app.use(errorHandler);
  return request(app).get("/uji");
};

describe("errorHandler", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("mengirim AppError sesuai bentuk di README", async () => {
    const res = await requestWithError(new AppError(409, "MENU_SOLD_OUT", "Es teh sudah habis.", "items[1]"));

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: { code: "MENU_SOLD_OUT", message: "Es teh sudah habis.", field: "items[1]" },
    });
  });

  it("tidak menyertakan field saat error bukan dari satu isian", async () => {
    const res = await requestWithError(new AppError(403, "FORBIDDEN", "Akses ditolak."));

    expect(res.body).toEqual({ error: { code: "FORBIDDEN", message: "Akses ditolak." } });
  });

  it("menunjukkan letak isian yang salah dari Zod", async () => {
    const schema = z.object({
      items: z.array(z.object({ qty: z.number().positive("Jumlah harus lebih dari 0") })),
    });
    const { error } = schema.safeParse({ items: [{ qty: 1 }, { qty: 0 }] });

    const res = await requestWithError(error);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_ERROR", message: "Jumlah harus lebih dari 0", field: "items[1].qty" },
    });
  });

  it("memakai pesan bawaan Zod dalam Bahasa Indonesia", async () => {
    const { error } = z.object({ id: z.uuid() }).safeParse({ id: "abc" });

    const res = await requestWithError(error);

    expect(res.body.error).toEqual({ code: "VALIDATION_ERROR", message: "UUID tidak valid", field: "id" });
  });

  it("menyembunyikan detail error yang tidak terduga", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const error = Object.assign(new Error("koneksi putus"), { meta: { phone: "08123" } });

    const res = await requestWithError(error);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe("INTERNAL_ERROR");
    expect(JSON.stringify(res.body)).not.toContain("koneksi putus");
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toContain("08123");
  });

  it("tidak menulis data pengguna ke log saat Prisma menolak isian", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const error = await prisma.profiles
      .create({ data: { id: "abc", display_name: "Nama Rahasia", role: "salah" as never } })
      .catch((reason: unknown) => reason);

    const res = await requestWithError(error);

    expect(res.status).toBe(500);
    expect(log.mock.calls[0][0]).toContain("Invalid value for argument `role`");
    expect(log.mock.calls[0][0]).not.toContain("Nama Rahasia");
  });
});

describe("createApp", () => {
  it("mengembalikan 404 saat endpoint tidak ada", async () => {
    const res = await request(createApp()).get("/tidak-ada");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: "NOT_FOUND", message: "Tidak ada endpoint GET /tidak-ada." },
    });
  });

  it("menolak body yang bukan JSON", async () => {
    const res = await request(createApp()).post("/uji").type("json").send("{salah");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("menolak body yang terlalu besar", async () => {
    const res = await request(createApp())
      .post("/uji")
      .send({ text: "a".repeat(101 * 1024) });

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("menolak body dengan encoding yang tidak dikenal", async () => {
    const res = await request(createApp()).post("/uji").type("json").set("Content-Encoding", "uji").send("{}");

    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe("BAD_REQUEST");
  });
});

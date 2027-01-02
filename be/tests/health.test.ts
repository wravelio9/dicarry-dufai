import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

vi.mock("../src/lib/prisma.js", () => ({
  prisma: { $queryRaw: vi.fn() },
}));

describe("GET /health", () => {
  beforeEach(() => {
    vi.mocked(prisma.$queryRaw).mockReset();
  });

  it("mengembalikan status ok saat database terhubung", async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([]);

    const res = await request(createApp()).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", database: "up" });
  });

  it("mengembalikan 503 tanpa detail error saat database mati", async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValue(new Error("rahasia"));

    const res = await request(createApp()).get("/health");

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "error", database: "down" });
  });
});

import { generateKeyPairSync, randomUUID, sign } from "node:crypto";
import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "../src/lib/prisma.js";
import { requireAuth, requireRole } from "../src/middlewares/auth.middleware.js";
import { errorHandler } from "../src/middlewares/error-handler.middleware.js";

vi.mock("../src/lib/prisma.js", () => ({
  prisma: { profiles: { findFirst: vi.fn() } },
}));

const userId = randomUUID();
const keys = generateKeyPairSync("ec", { namedCurve: "P-256" });
const otherKeys = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwks = { keys: [{ ...keys.publicKey.export({ format: "jwk" }), kid: "uji", alg: "ES256", use: "sig" }] };
const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

const createToken = ({ claims = {}, header = {}, privateKey = keys.privateKey } = {}) => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const content = `${encode({ alg: "ES256", typ: "JWT", kid: "uji", ...header })}.${encode({ sub: userId, exp, ...claims })}`;
  const signature = sign("sha256", Buffer.from(content), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return `${content}.${signature.toString("base64url")}`;
};

const createTestApp = () => {
  const app = express();
  app.get("/saya", requireAuth, (req, res) => {
    res.json(req.user);
  });
  app.get("/admin", requireAuth, requireRole("admin"), (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use(errorHandler);
  return app;
};

const get = (path: string, authorization?: string) => {
  const req = request(createTestApp()).get(path);
  return authorization ? req.set("Authorization", authorization) : req;
};

const mockProfile = (role: "pengguna" | "admin" | null) => {
  const profile = role && { id: userId, role };
  vi.mocked(prisma.profiles.findFirst).mockResolvedValue(profile as never);
};

beforeEach(() => {
  vi.mocked(prisma.profiles.findFirst).mockReset();
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json(jwks));
});

describe("requireAuth", () => {
  it("mengenali akun dari token yang sah", async () => {
    mockProfile("pengguna");

    const res = await get("/saya", `Bearer ${createToken()}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: userId, role: "pengguna" });
    expect(prisma.profiles.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: userId, deleted_at: null } }),
    );
  });

  it.each([undefined, "Bearer", "Basic abc", "Bearer a b"])("menolak header %s", async (authorization) => {
    const res = await get("/saya", authorization);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
    expect(prisma.profiles.findFirst).not.toHaveBeenCalled();
  });

  it.each([
    ["bentuknya salah", "bukan-token"],
    ["sudah kedaluwarsa", createToken({ claims: { exp: 1 } })],
    ["ditandatangani kunci lain", createToken({ privateKey: otherKeys.privateKey })],
    ["algoritmanya diganti", createToken({ header: { alg: "RS256" } })],
    ["mengaku tidak perlu tanda tangan", createToken({ header: { alg: "none" } })],
    ["tidak punya ID pengguna", createToken({ claims: { sub: undefined } })],
  ])("menolak token yang %s", async (_alasan, token) => {
    mockProfile("admin");

    const res = await get("/saya", `Bearer ${token}`);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
    expect(prisma.profiles.findFirst).not.toHaveBeenCalled();
  });

  it.each([
    [403, 401, "UNAUTHENTICATED"],
    [429, 503, "AUTH_UNAVAILABLE"],
    [500, 503, "AUTH_UNAVAILABLE"],
  ])("menanyakan token lama ke Supabase: dijawab %i menjadi %i", async (supabaseStatus, status, code) => {
    fetchMock.mockImplementation(async () => Response.json({ message: "uji" }, { status: supabaseStatus }));

    const res = await get("/saya", `Bearer ${createToken({ header: { alg: "HS256" } })}`);

    expect(String(fetchMock.mock.calls[0][0])).toBe("http://supabase.uji/auth/v1/user");
    expect(res.status).toBe(status);
    expect(res.body.error.code).toBe(code);
    expect(prisma.profiles.findFirst).not.toHaveBeenCalled();
  });

  it("menolak akun yang sudah dihapus atau belum punya profil", async () => {
    mockProfile(null);

    const res = await get("/saya", `Bearer ${createToken()}`);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("mengembalikan 503 saat layanan login tidak bisa dihubungi", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const res = await get("/saya", `Bearer ${createToken({ header: { kid: "kunci-baru" } })}`);

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe("AUTH_UNAVAILABLE");
  });
});

describe("requireRole", () => {
  it("mengizinkan admin", async () => {
    mockProfile("admin");

    const res = await get("/admin", `Bearer ${createToken()}`);

    expect(res.status).toBe(200);
  });

  it("menolak pengguna biasa walaupun tokennya mengaku admin", async () => {
    mockProfile("pengguna");

    const res = await get("/admin", `Bearer ${createToken({ claims: { role: "admin" } })}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("meminta login lebih dulu", async () => {
    const res = await get("/admin");

    expect(res.status).toBe(401);
  });
});

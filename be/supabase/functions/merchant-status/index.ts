import { createClient } from "npm:@supabase/supabase-js@2";

// Dipanggil juga dari `expo start --web`, jadi preflight harus dijawab.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fail = (status: number, code: string, message: string, field?: string) =>
  Response.json({ error: { code, message, field } }, { status, headers: cors });

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

// POST /merchant-status { merchant_id, is_open } (M-02)
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return fail(405, "METHOD_NOT_ALLOWED", "Gunakan POST.");

  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
  const { data: auth } = token ? await db.auth.getUser(token) : { data: { user: null } };
  if (!auth.user) return fail(401, "UNAUTHENTICATED", "Masuk dulu untuk melanjutkan.");

  const body = await req.json().catch(() => null);
  if (typeof body?.merchant_id !== "string" || !UUID.test(body.merchant_id)) {
    return fail(400, "INVALID_INPUT", "ID toko tidak valid.", "merchant_id");
  }
  if (typeof body.is_open !== "boolean") {
    return fail(400, "INVALID_INPUT", "Status toko tidak valid.", "is_open");
  }

  // service_role melewati RLS: kepemilikan wajib ikut di filter.
  let update = db.from("merchants").update({ is_open: body.is_open })
    .eq("id", body.merchant_id).eq("owner_id", auth.user.id);
  // Toko yang ditangguhkan tetap boleh tutup, tetapi tidak boleh buka.
  if (body.is_open) update = update.is("suspended_at", null);
  const { data, error } = await update.select("id, is_open").maybeSingle();

  if (error) {
    console.error(error);
    return fail(503, "UNAVAILABLE", "Layanan sedang gangguan. Coba lagi.");
  }
  if (!data) return fail(403, "FORBIDDEN", "Toko ini tidak bisa diubah.");
  return Response.json(data, { headers: cors });
});

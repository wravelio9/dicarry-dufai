import { z } from "zod";

const requiredText = (name: string) => z.string({ error: `${name} wajib diisi` });

const requiredUrl = (name: string, protocol: RegExp, example: string) => {
  return requiredText(name).pipe(z.url({ protocol, error: `${name} harus berupa alamat, contoh ${example}` }));
};

const positiveInteger = (name: string) => {
  const error = `${name} harus berupa bilangan bulat lebih dari 0`;
  return z.coerce.number({ error }).int(error).positive(error);
};

const envSchema = z.object({
  PORT: positiveInteger("PORT").max(65_535, "PORT maksimal 65535").default(3000),
  DATABASE_URL: requiredUrl("DATABASE_URL", /^postgres(ql)?$/, "postgresql://user:password@host:5432/postgres"),
  SUPABASE_URL: requiredUrl("SUPABASE_URL", /^https?$/, "https://project.supabase.co"),
  SUPABASE_PUBLISHABLE_KEY: requiredText("SUPABASE_PUBLISHABLE_KEY"),
  SUPABASE_SECRET_KEY: requiredText("SUPABASE_SECRET_KEY"),
  MIDTRANS_SERVER_KEY: z.string().optional(),
  MIDTRANS_IS_PRODUCTION: z
    .enum(["true", "false"], { error: "MIDTRANS_IS_PRODUCTION harus true atau false" })
    .default("false")
    .transform((value) => value === "true"),
  ORDER_ACCEPT_MINUTES: positiveInteger("ORDER_ACCEPT_MINUTES").default(5),
  ORDER_PAYMENT_MINUTES: positiveInteger("ORDER_PAYMENT_MINUTES").default(2),
  ORDER_PICKUP_MINUTES: positiveInteger("ORDER_PICKUP_MINUTES").default(60),
  GEMINI_API_KEY: z.string().optional(),
  FCM_SERVICE_ACCOUNT: z.string().optional(),
  GOOGLE_SERVICE_ACCOUNT: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export const parseEnv = (source: NodeJS.ProcessEnv) => {
  const filled = Object.fromEntries(
    Object.entries(source)
      .map(([name, value]) => [name, value?.trim()])
      .filter(([, value]) => value),
  );

  return envSchema.safeParse(filled);
};

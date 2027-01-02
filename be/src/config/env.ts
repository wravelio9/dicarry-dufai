import { parseEnv } from "../validators/env.validator.js";

const parsed = parseEnv(process.env);

if (!parsed.success) {
  const messages = parsed.error.issues.map((issue) => `- ${issue.message}`).join("\n");
  console.error(`Konfigurasi .env belum benar:\n${messages}`);
  process.exit(1);
}

export const env = parsed.data;

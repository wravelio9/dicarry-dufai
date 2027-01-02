import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

const server = createApp().listen(env.PORT, (error) => {
  if (error) {
    console.error(`Server gagal menyala di port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API berjalan di http://localhost:${env.PORT}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} diterima, server dimatikan...`);
  server.close(async () => {
    await Promise.allSettled([prisma.$disconnect()]);
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

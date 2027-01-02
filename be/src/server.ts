import { createApp } from "./app.js";
import { env } from "./config/env.js";

const server = createApp().listen(env.PORT, (error) => {
  if (error) {
    console.error(`Server gagal menyala di port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API berjalan di http://localhost:${env.PORT}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} diterima, server dimatikan...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

import { createApp } from "./app.js";

const port = Number(process.env.PORT) || 3000;

const server = createApp().listen(port, (error) => {
  if (error) {
    console.error(`Server gagal menyala di port ${port}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API berjalan di http://localhost:${port}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} diterima, server dimatikan...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

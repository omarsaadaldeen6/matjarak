import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";

const port = Number(process.env.EMBEDDED_PG_PORT ?? 55432);
const dataDir = path.resolve(process.cwd(), "../../.data/pg");

async function main(): Promise<void> {
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "postgres",
    password: "postgres",
    port,
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
  });

  const fresh = !existsSync(path.join(dataDir, "PG_VERSION"));
  if (fresh) {
    console.log("Initialising embedded PostgreSQL cluster...");
    await pg.initialise();
  }

  await pg.start();

  try {
    await pg.createDatabase("matjarak");
    console.log("Created database matjarak");
  } catch {
    console.log("Database matjarak already exists");
  }

  console.log(`Embedded PostgreSQL 17 ready on 127.0.0.1:${port} (user postgres / postgres)`);
  console.log("Press Ctrl+C to stop.");

  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    console.log("Stopping embedded PostgreSQL...");
    try {
      await pg.stop();
    } finally {
      process.exit(0);
    }
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  setInterval(() => undefined, 1 << 30);
}

void main();
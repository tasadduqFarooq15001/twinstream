// Runs next dev, build or start with the database ready.
// With no DATABASE_URL a private Postgres is kept in .data/pg, so nothing has to be installed.
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import net from "node:net";

const [task = "dev", ...rest] = process.argv.slice(2);
const PORT = 54329;
const hosted = !!(process.env.VERCEL || process.env.CI);
if (!hosted && !existsSync(".env")) {
  const hex = () => randomBytes(24).toString("hex");
  writeFileSync(".env", `# Made for this computer only. Never commit this file.\nDATABASE_URL=postgres://twinstream:${hex()}@127.0.0.1:${PORT}/twinstream\nPAYLOAD_SECRET=${hex()}\n`);
}
if (!hosted && existsSync(".env")) process.loadEnvFile(".env");
const db = process.env.DATABASE_URL && new URL(process.env.DATABASE_URL);
const node = (args) => { const r = spawnSync(process.execPath, args, { stdio: "inherit" }); if (r.status) process.exit(r.status); };
const open = () => new Promise((ok) => { const s = net.connect(PORT, "127.0.0.1", () => { s.destroy(); ok(true); }); s.on("error", () => ok(false)); });

let pg, fresh = false;
if (db && db.hostname === "127.0.0.1" && +db.port === PORT && !(await open())) {
  const { default: Postgres } = await import("embedded-postgres");
  fresh = !existsSync(".data/pg");
  pg = new Postgres({ databaseDir: ".data/pg", port: PORT, user: db.username, password: db.password, persistent: true, initdbFlags: ["--encoding=UTF8", "--locale=C"], postgresFlags: ["-c", "listen_addresses=127.0.0.1"], onLog: () => {}, onError: (e) => e && console.error(String(e)) });
  if (fresh) await pg.initialise();
  await pg.start();
  // a second name in DATABASE_URL gives a separate database, for trying things out
  await pg.createDatabase(db.pathname.slice(1)).catch(() => {}); // it already exists
}
const payload = "node_modules/payload/bin.js";
if (db) node([payload, "migrate"]);
if (fresh || task === "seed") node([payload, "run", "cms/seed.ts"]);
if (task === "seed") { await pg?.stop(); process.exit(0); }
if (task === "payload") { node([payload, ...rest]); await pg?.stop(); process.exit(0); }

const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", task, ...rest], { stdio: "inherit" });
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => child.kill(s));
child.on("exit", async (code) => { await pg?.stop(); process.exit(code ?? 0); });

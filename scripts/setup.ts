import { mkdirSync, existsSync, unlinkSync } from "node:fs";
import { resolve, join } from "node:path";
const dir = process.env.QUILLA_DATA_DIR || resolve(".data");
process.env.QUILLA_DATA_DIR = dir;
mkdirSync(dir, { recursive: true });
if (process.argv.includes("--reset")) {
  for (const file of [
    "quilla.sqlite",
    "quilla.sqlite-wal",
    "quilla.sqlite-shm",
    "auth.sqlite",
    "auth.sqlite-wal",
    "auth.sqlite-shm",
  ]) {
    const path = join(dir, file);
    if (existsSync(path)) unlinkSync(path);
  }
}
const { getDatabase, migrate, Repository, installationId, Database } =
  await import("@quilla/database");
// Migrate before initializing authentication: a clean installation has no auth tables yet.
const { migrateAuthDatabase } = await import("@quilla/auth/factory");
const migrationDatabase = new Database(join(dir, "auth.sqlite"));
try {
  await migrateAuthDatabase({
    database: migrationDatabase,
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3210",
    secret: crypto.randomUUID() + crypto.randomUUID(),
  });
} finally {
  migrationDatabase.close();
}
const { auth, authDatabase } = await import("@quilla/auth");
const {
  exampleTeam,
  openDjBusiness,
  exampleJoinedAt,
  isNewInstallation,
} = await import("./example-business");
const db = getDatabase();
migrate(db);
const repo = new Repository(db);
const now = new Date();
const password = "gonzalo2026";
const account = async (person: { name: string; email: string }) =>
  authDatabase.one<{ id: string; name: string; email: string }>(
    'SELECT id,name,email FROM "user" WHERE email=?',
    person.email,
  ) ??
  (
    await auth.api.signUpEmail({
      body: { name: person.name, email: person.email, password },
    })
  ).user;
// Only an installation whose workspace does not exist yet receives the example.
// An existing one keeps its brand, catalogue, accounts and history untouched.
if (isNewInstallation(repo, installationId)) {
  // A new installation starts with a DJ service and an empty customer list.
  const owner = await account(exampleTeam);
  openDjBusiness(repo, installationId, now);
  repo.actor(owner, installationId, exampleJoinedAt(exampleTeam, now));
  repo.setRole(installationId, owner.id, "owner");
  console.log(
    "\nQuilla is ready: a DJ event service with an empty customer list and example guide prices. No online payments are enabled.\n",
  );
  console.log(
    `DJ account: ${exampleTeam.email}\nPassword: ${password}\nRun: pnpm dev → http://localhost:3210\n`,
  );
} else
  console.log(
    "\nQuilla is ready. This installation already existed, so its brand, catalogue, accounts and records were left as they are.\nTo start again with the example business, stop the server and run pnpm db:reset (it deletes the local databases).\nRun: pnpm dev → http://localhost:3210\n",
  );
process.exit(0);

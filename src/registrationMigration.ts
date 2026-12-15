import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { prisma } from "./lib/prisma";

const registration = "20261123130010_optional_user_fields";

// Limit this rollout to the public registration migration on Render.
export async function ensureRegistrationMigration() {
  const rows = await prisma.$queryRaw<{ migration_name: string }[]>`
    SELECT migration_name FROM "_prisma_migrations"
    WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL
  `;
  const applied = new Set(rows.map(row => row.migration_name));
  if (applied.has(registration)) return;

  const pending = readdirSync("prisma/migrations", { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !applied.has(entry.name));
  if (pending.length !== 1 || pending[0]?.name !== registration) {
    throw new Error("Confira as migrações pendentes antes de publicar o cadastro.");
  }

  execFileSync("npm", ["run", "migrate:deploy"], { stdio: "inherit", timeout: 90000 });
}

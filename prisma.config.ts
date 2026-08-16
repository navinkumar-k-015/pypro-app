// Prisma v7 — connection URLs live here, NOT in schema.prisma
// DATABASE_POSTGRES_URL      = direct connection  (used by Prisma CLI / migrations)
// DATABASE_PRISMA_DATABASE_URL = pooled / Accelerate URL (used by PrismaClient at runtime)
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Direct URL — Prisma CLI uses this for `prisma migrate` and `prisma db push`
    url: process.env["DATABASE_POSTGRES_URL"]!,
  },
});

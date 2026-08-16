// Prisma v7 — singleton PrismaClient
// DATABASE_PRISMA_DATABASE_URL = pooled URL used at runtime (e.g. Prisma Accelerate or Neon pooler)
// DATABASE_POSTGRES_URL        = direct URL used by Prisma CLI (set in prisma.config.ts)
import { PrismaClient } from "@prisma/client";

declare global {
    // eslint-disable-next-line no-var
    var __prisma: PrismaClient | undefined;
}

function createPrismaClient() {
    return new PrismaClient({
        log:
            process.env.NODE_ENV === "development"
                ? ["error", "warn"]
                : ["error"],
        datasources: {
            db: {
                // Use pooled URL at runtime; falls back to direct URL if pooled is not set
                url:
                    process.env.DATABASE_PRISMA_DATABASE_URL ??
                    process.env.DATABASE_POSTGRES_URL!,
            },
        },
    });
}

export const prisma: PrismaClient =
    global.__prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
    global.__prisma = prisma;
}

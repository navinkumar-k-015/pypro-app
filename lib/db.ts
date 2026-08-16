// Prisma v7 — generated client lives in node_modules/.prisma/client
// Import from the generated path for reliable resolution
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { PrismaClient } from ".prisma/client";

declare global {
    // eslint-disable-next-line no-var
    var __prisma: InstanceType<typeof PrismaClient> | undefined;
}

export const prisma: InstanceType<typeof PrismaClient> =
    global.__prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
    global.__prisma = prisma;
}

import { PrismaClient } from "@prisma/client";

// One shared client. In dev, Next reloads modules often, so keep it on globalThis.
const g = globalThis;
export const prisma = g.__prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__prisma = prisma;

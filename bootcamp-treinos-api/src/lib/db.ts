import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";
import { validateTestDatabaseUrl } from "./test-database.js";

const connectionString =
  process.env.NODE_ENV === "test" || process.env.VITEST === "true"
    ? validateTestDatabaseUrl(process.env.DATABASE_URL)
    : process.env.DATABASE_URL;

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

export { prisma };

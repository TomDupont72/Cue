import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import { PrismaClient } from "@/generated/prisma/client.js";
import { env } from "@/shared/config/env.js";

const databaseUrl = env.DATABASE_URL;

const pool = new Pool({
  connectionString: databaseUrl,
  onConnect: async (client) => {
    await client.query("SET TIME ZONE 'UTC'");
  }
});
const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });

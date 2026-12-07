import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleNode } from "drizzle-orm/node-postgres";

import * as schema from "@/lib/db/schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to connect to the database.");
}

const isLocalPostgres =
  databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");

export const db = isLocalPostgres
  ? drizzleNode(new Pool({ connectionString: databaseUrl }), { schema })
  : drizzleHttp(neon(databaseUrl), { schema });

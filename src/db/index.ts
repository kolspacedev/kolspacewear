// src/db/index.ts
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!); // ✅ returns NeonQueryFunction
export const db = drizzle(sql, { schema });

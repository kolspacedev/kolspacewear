// drizzle.config.ts
import type { Config } from "drizzle-kit";

export default {
  schema: "./src/db/schema.ts",   // path to your schema
  out: "./drizzle",               // where migrations will be generated
  dialect: "postgresql",          // ✅ back to dialect (not driver)
  dbCredentials: {
    url: process.env.DATABASE_URL!, // ✅ use `url`, not `connectionString`
  },
} satisfies Config;

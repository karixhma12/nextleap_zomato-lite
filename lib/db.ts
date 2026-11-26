import { neon } from "@neondatabase/serverless";

// One connection helper for the whole backend. Reads the secret from the environment.
export const sql = neon(process.env.DATABASE_URL!);

import { readFile } from "node:fs/promises";
import { pool } from "./database.js";

export async function initializeDatabase() {
  const schemaUrl = new URL("../../db/schema.sql", import.meta.url);
  const schema = await readFile(schemaUrl, "utf8");
  const statements = schema
    .replace(/^CREATE DATABASE[^;]+;\s*/im, "")
    .replace(/^USE\s+[^;]+;\s*/im, "")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }

  console.log(`Database schema ready (${statements.length} tables checked)`);
}

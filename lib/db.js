import { neon } from "@neondatabase/serverless";

async function ensureTable(sql) {
  await sql`create table if not exists scenarios (id text primary key, name text not null, input jsonb not null, created timestamptz default now())`;
}

export async function saveScenario(name, input) {
  const sql = neon(process.env.DATABASE_URL);
  await ensureTable(sql);
  const id = crypto.randomUUID().slice(0, 8);
  await sql`insert into scenarios (id, name, input) values (${id}, ${name}, ${JSON.stringify(input)})`;
  return id;
}

export async function getScenario(id) {
  const sql = neon(process.env.DATABASE_URL);
  await ensureTable(sql);
  const rows = await sql`select * from scenarios where id = ${id || ""}`;
  return rows[0];
}

export async function listScenarios() {
  const sql = neon(process.env.DATABASE_URL);
  await ensureTable(sql);
  const rows = await sql`select id, name from scenarios order by created desc limit 50`;
  return rows;
}
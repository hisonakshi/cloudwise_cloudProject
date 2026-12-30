import { neon } from "@neondatabase/serverless";
async function db() {
  const sql = neon(process.env.DATABASE_URL);
  await sql`create table if not exists scenarios (id text primary key, name text not null, input jsonb not null, created timestamptz default now())`;
  return sql;
}
export async function saveScenario(name, input) {
  const sql = await db(), id = crypto.randomUUID().slice(0, 8);
  await sql`insert into scenarios (id, name, input) values (${id}, ${name}, ${JSON.stringify(input)})`;
  return id;
}
export async function getScenario(id) { return (await (await db())`select * from scenarios where id = ${id || ""}`)[0]; }
export async function listScenarios() { return (await db())`select id, name from scenarios order by created desc limit 50`; }

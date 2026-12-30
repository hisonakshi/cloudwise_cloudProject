import { validate } from "../../../lib/calc.js";
import { saveScenario } from "../../../lib/db.js";
export async function POST(req) {
  let body, input;
  try { body = await req.json(); input = validate(body); }
  catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
  try { return Response.json({ id: await saveScenario(String(body.name || "Untitled").slice(0, 60), input) }); }
  catch (e) { console.error(e); return Response.json({ error: "Could not save. Check the database connection." }, { status: 500 }); }
}

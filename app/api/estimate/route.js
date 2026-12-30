import { estimate } from "../../../lib/calc.js";
export async function POST(req) {
  try { return Response.json(estimate(await req.json())); }
  catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

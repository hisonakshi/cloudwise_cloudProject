import { listScenarios, getScenario } from "../../lib/db.js";
import { estimate } from "../../lib/calc.js";
import Results from "../../components/Results.js";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }) {
  const q = await searchParams, list = await listScenarios();
  const chosen = await Promise.all([q.a, q.b].map(getScenario));
  return (<><h1>Compare two scenarios</h1>
    <form>{["a", "b"].map((k) => (<label key={k}>Scenario {k.toUpperCase()}<select name={k} defaultValue={q[k]}>{list.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}</select></label>))}<button>Compare</button></form>
    <div className="two">{chosen.map((s, i) => s && <article key={i}><h2>{s.name}</h2><Results data={estimate(s.input)} /></article>)}</div></>);
}

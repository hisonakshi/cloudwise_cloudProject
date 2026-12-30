import { RULES } from "../../lib/calc.js";
import { PARAMS } from "../../config.js";
export default function Page() {
  return (<><h1>How we decide</h1><ol>{RULES.map((r) => <li key={r}>{r}</li>)}</ol>
    <p>Instances needed = ceiling(requests per second ÷ (capacity × {PARAMS.targetUtil})), at least {PARAMS.minInstances}. New instances serve from the next hour. PaaS adds one per hour.</p></>);
}

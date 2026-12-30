import BreakEven from "./BreakEven.js";
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

function Sim({ title, s }) {
  const top = s.peak, y = (n) => 110 - (n / top) * 100;
  return (<section><h3>{title}</h3>
    <svg viewBox="0 0 480 126" role="img" aria-label={title}>
      {s.need.map((n, h) => (<g key={h}>
        <rect x={h * 20 + 2} y={y(n)} width="16" height={110 - y(n)} fill={s.breaches.includes(h) ? "#c2410c" : "#2563a8"}><title>{`${h}:00 needed ${n}, serving ${s.serving[h]}`}</title></rect>
        {h % 3 === 0 && <text x={h * 20 + 2} y="123" fontSize="9" fill="currentColor">{h}:00</text>}
      </g>))}
      <line x1="0" x2="480" y1={y(top)} y2={y(top)} stroke="currentColor" strokeDasharray="4" />
    </svg>
    <p>Blue: instances needed. Orange: SLA breach hour. Dashed line: fixed provisioning at peak ({top}).</p>
    <p>Fixed-peak waste: {s.wastePct}%. Saved by scaling: {inr(s.saved)} a month. Breach hours: {s.breaches.map((h) => h + ":00").join(", ") || "none"}.</p>
  </section>);
}

export default function Results({ data }) {
  const { recommendation: r, costs, elasticity: e } = data;
  return (<div>
    <h2>{r.service} on {r.deployment.toLowerCase()} cloud</h2><p>{r.reason}</p>
    <div className="scroll"><table><thead><tr><th>Option</th><th>Compute</th><th>Storage</th><th>Transfer</th><th>Monthly total</th></tr></thead>
      <tbody>{Object.entries(costs).map(([k, c]) => (<tr key={k}><td>{k}<small>{c.note}</small></td><td>{inr(c.compute)}</td><td>{inr(c.storage)}</td><td>{inr(c.transfer)}</td><td><b>{inr(c.total)}</b></td></tr>))}</tbody></table></div>
    <Sim title={`IaaS VM ${e.iaas.size}`} s={e.iaas} /><Sim title="PaaS" s={e.paas} />
    <BreakEven costs={costs} />
  </div>);
}

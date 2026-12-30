import { RATES } from "../config.js";

export default function BreakEven({ costs }) {
  const o = RATES.onprem;
  const servers = Math.round(costs["On-premise"].total / (o.capex / o.months + o.upkeep));
  const cloud = Math.min(...Object.entries(costs).filter(([k]) => k !== "On-premise").map(([, c]) => c.total));
  const months = Array.from({ length: o.months }, (_, i) => i + 1);
  const own = (m) => servers * (o.capex + o.upkeep * m);
  const month = months.find((m) => own(m) < cloud * m);
  const max = Math.max(own(o.months), cloud * o.months);
  const line = (f) => months.map((m) => `${(m / o.months) * 480},${110 - (f(m) / max) * 100}`).join(" ");
  return (
    <section>
      <h3>Break-even over {o.months} months</h3>
      <svg viewBox="0 0 480 115" role="img" aria-label="Total cost of cloud and on-premise by month">
        <polyline points={line(own)} fill="none" stroke="#c2410c" strokeWidth="2" />
        <polyline points={line((m) => cloud * m)} fill="none" stroke="#2563a8" strokeWidth="2" />
      </svg>
      <p>Orange: on-premise total. Blue: cheapest cloud total. {month ? `On-premise becomes cheaper in month ${month}.` : `On-premise does not become cheaper within ${o.months} months.`}</p>
    </section>
  );
}
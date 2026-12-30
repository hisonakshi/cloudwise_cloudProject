import { PARAMS as P, RATES as R } from "../config.js";

export function validate(b = {}) {
  const num = (k) => { const v = Number(b[k]); if (b[k] === "" || b[k] == null || !Number.isFinite(v) || v < 0 || v > 1e7) throw new Error(`${k} must be a number from 0 to 10,000,000`); return v; };
  const curve = Array.isArray(b.curve) ? b.curve.map(Number) : [];
  if (curve.length !== 24 || curve.some((v) => !Number.isFinite(v) || v < 0 || v > 1e6)) throw new Error("curve needs 24 values from 0 to 1,000,000 (requests per second)");
  return { users: num("users"), storageGB: num("storageGB"), transferGB: num("transferGB"), curve,
    osControl: !!b.osControl, onCampus: !!b.onCampus, shared: !!b.shared };
}

const needed = (curve, cap) => curve.map((r) => Math.max(P.minInstances, Math.ceil(r / (cap * P.targetUtil) - 1e-9)));
const sum = (a) => a.reduce((x, y) => x + y, 0);

// Scale down is immediate; scale up arrives an hour later. The day repeats, so run it twice.
function scale(need, maxStep = Infinity) {
  let prevNeed = need[23], serving = need[23], out = [];
  for (let pass = 0; pass < 2; pass++) out = need.map((n) => {
    serving = Math.min(n, maxStep === Infinity ? prevNeed : serving + maxStep);
    prevNeed = n;
    return serving;
  });
  return out;
}

function simulate(curve, { price, cap }, maxStep) {
  const need = needed(curve, cap), serving = scale(need, maxStep), peak = Math.max(...need);
  return { need, serving, peak,
    wastePct: +(100 * (1 - sum(need) / (peak * 24))).toFixed(1),
    saved: (peak * 24 - sum(serving)) * price * R.days,
    breaches: need.flatMap((n, h) => (serving[h] < n ? [h] : [])),
    compute: sum(serving) * price * R.days };
}

export function estimate(input) {
  const w = validate(input);
  const usage = { storage: w.storageGB * R.storageGB, transfer: w.transferGB * R.transferGB };
  const row = (compute, extra = usage, note = "") => ({ compute: Math.round(compute), ...extra, total: Math.round(compute + extra.storage + extra.transfer), note });
  const free = { storage: 0, transfer: 0 };
  const sizes = Object.entries(R.vm).map(([size, vm]) => ({ size, vm, sim: simulate(w.curve, vm) }));
  const od = sizes.reduce((a, b) => (b.sim.compute < a.sim.compute ? b : a));
  const resCost = (s) => s.sim.peak * s.vm.price * (1 - R.reservedDiscount) * R.monthHours;
  const res = sizes.reduce((a, b) => (resCost(b) < resCost(a) ? b : a));
  const paas = simulate(w.curve, R.paas, 1);
  const o = R.onprem, servers = Math.max(...needed(w.curve, o.cap));
  const costs = {
    "IaaS on-demand": row(od.sim.compute, usage, `VM ${od.size}`),
    "IaaS reserved": row(resCost(res), usage, `${res.sim.peak} x VM ${res.size}`),
    PaaS: row(paas.compute, usage, "one instance added per hour"),
    SaaS: row(w.users * R.saasPerUser, free, "storage and transfer assumed included"),
    "On-premise": row(servers * (o.capex / o.months + o.upkeep), free, `${servers} server(s)`),
  };
  return { input: w, costs, recommendation: recommend(w, costs),
    elasticity: { iaas: { size: od.size, ...od.sim }, paas } };
}

export const RULES = [
  "If data must stay on campus and the peak is over 3 times the average, use hybrid.",
  "Otherwise, if data must stay on campus, use private.",
  "Otherwise, if several institutions share the system, use community.",
  "Otherwise, use public.",
  "If OS-level control is needed or data must stay on campus, use IaaS.",
  "Otherwise, use whichever of SaaS and PaaS costs less per month.",
];

function recommend(w, c) {
  const peak = Math.max(...w.curve), avg = sum(w.curve) / 24;
  const ratio = avg ? (peak / avg).toFixed(1) : "0";
  const [deployment, why] = w.onCampus
    ? ratio > 3 ? ["Hybrid", `data must stay on campus, and the peak is ${ratio}x the average, so bursts can use public cloud without moving that data`] : ["Private", `data must stay on campus and the peak is only ${ratio}x the average`]
    : w.shared ? ["Community", "several institutions share this system"] : ["Public", "there is no campus or sharing restriction"];
  const service = w.osControl || w.onCampus ? "IaaS" : c.SaaS.total < c.PaaS.total ? "SaaS" : "PaaS";
  const sWhy = w.osControl ? "you need OS-level control" : w.onCampus ? "you must control where data lives"
    : `no OS control is needed and it is cheaper (SaaS ₹${c.SaaS.total}, PaaS ₹${c.PaaS.total} a month)`;
  return { service, deployment, reason: `${service} because ${sWhy}. ${deployment} because ${why}.` };
}

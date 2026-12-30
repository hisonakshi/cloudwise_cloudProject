"use client";
import { useState } from "react";
import { TEMPLATES } from "../config.js";
import Results from "../components/Results.js";

export default function Home() {
  const [f, setF] = useState({ name: "My startup", users: 500, storageGB: 50, transferGB: 100, curve: TEMPLATES["College ERP"].join(", "), osControl: false, onCampus: false, shared: false });
  const [data, setData] = useState(null), [msg, setMsg] = useState(""), [link, setLink] = useState("");
  const set = (k, v) => { setF({ ...f, [k]: v }); setData(null); setLink(""); };
  async function send(url) {
    setMsg("Working…");
    try {
      const curve = f.curve.split(",").map((s) => (s.trim() === "" ? null : Number(s)));
      if (curve.includes(null)) throw new Error("The traffic curve has an empty value");
      const res = await fetch(url, { method: "POST", body: JSON.stringify({ ...f, curve }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg("");
      return json;
    } catch (err) { setMsg(err.message); }
  }
  const input = (k, label, type = "number") => (<label>{label}<input type={type} value={f[k]} onChange={(e) => set(k, e.target.value)} /></label>);
  const check = (k, label) => (<label className="check"><input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)} />{label}</label>);
  return (<>
    <h1>How should you run your workload?</h1>
    {input("name", "Scenario name", "text")}{input("users", "Users")}{input("storageGB", "Storage (GB)")}{input("transferGB", "Data out per month (GB)")}
    <label>Traffic template<select onChange={(e) => set("curve", TEMPLATES[e.target.value].join(", "))}>{Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}</select></label>
    <label>Requests per second, hour 0 to 23<textarea rows="3" value={f.curve} onChange={(e) => set("curve", e.target.value)} /></label>
    {check("osControl", "Needs OS-level control")}{check("onCampus", "Data must stay on campus")}{check("shared", "Shared by several institutions")}
    <button onClick={async () => setData(await send("/api/estimate"))}>Estimate cost</button>{" "}
    {data && <button onClick={async () => { const j = await send("/api/scenarios"); if (j) setLink(`/scenario/${j.id}`); }}>Save scenario</button>}
    <p role="status">{msg} {link && <a href={link}>Saved. Open its shareable page</a>}</p>
    {data && <Results data={data} />}
  </>);
}

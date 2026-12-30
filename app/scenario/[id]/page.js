import PrintButton from "../../../components/PrintButton.js";
import { notFound } from "next/navigation";
import { getScenario } from "../../../lib/db.js";
import { estimate } from "../../../lib/calc.js";
import Results from "../../../components/Results.js";
export default async function Page({ params }) {
  const s = await getScenario((await params).id);
  if (!s) notFound();
  return (<><h1>{s.name}</h1><PrintButton /><Results data={estimate(s.input)} /></>);
}

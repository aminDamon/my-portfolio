import { orbit } from "@/content/tools";
import ToolPage from "../ToolPage";
import Studio from "./Studio";

export const metadata = { title: "Orbit Loom — 3D light sculpture studio", description: orbit.description };

export default function Page() {
  return (
    <ToolPage tool={orbit}>
      <div className="mt-5 mb-7 flex flex-wrap items-center justify-between gap-3 text-bone/70">
        <p>Weave light into a moving 3D sculpture. Save any frame as a print.</p>
        <span className="font-mono text-xs tracking-widest">PNG / 2400 × 2400</span>
      </div>
      <Studio />
    </ToolPage>
  );
}

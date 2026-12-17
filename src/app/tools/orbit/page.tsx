import { orbit, tools } from "@/content/tools";
import Link from "next/link";
import Studio from "./Studio";

export const metadata = { title: "Orbit Studio — 3D screenshot mockups", description: orbit.description };

export default function Page() {
  return (
    <>
      <Studio />
      <nav aria-label="More tools" className="gutter mx-auto flex max-w-[1580px] flex-wrap gap-6 py-10">
        {tools.filter(item => item !== orbit).map(item => (
          <Link className="link-line text-bone/80 hover:text-accent" href={item.href} key={item.href}>{item.title} ↗</Link>
        ))}
      </nav>
    </>
  );
}

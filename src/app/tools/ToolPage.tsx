import Link from "next/link";
import { tools } from "@/content/tools";

export default function ToolPage({ tool, children }: { tool: typeof tools[number]; children: React.ReactNode }) {
  const [name, action] = tool.title.split(" ");
  return (
    <main className="gutter mx-auto max-w-6xl py-[clamp(2rem,6vw,5rem)]">
      <h1 className="font-display text-[clamp(3rem,9vw,7.5rem)] leading-none">
        {name} <em>{action}</em><span className="text-accent">.</span>
      </h1>
      {children}
      <nav aria-label="More tools" className="mt-14 flex flex-wrap gap-6 border-t border-line pt-6">
        {tools.filter(item => item.href !== tool.href).map(item => (
          <Link className="link-line text-bone/80 hover:text-accent" href={item.href} key={item.href}>{item.title} ↗</Link>
        ))}
      </nav>
    </main>
  );
}

import Link from "next/link";
import "../globals.css";
import { ArrowLeft } from "lucide-react";
import { siteFontVariables } from "@/lib/fonts";
import { getSite } from "@/content/site";
import Grain from "@/components/ui/Grain";

export default function PublicToolsLayout({ children }: { children: React.ReactNode }) {
  const { preloader } = getSite();
  return (
    <html lang="en" data-ready="true" className={siteFontVariables}>
      <body>
        <header className="gutter flex items-center justify-between border-b border-line py-5">
          <Link href="/" className="flex items-center gap-3 font-display text-2xl hover:text-accent">
            <ArrowLeft size={18} /> {preloader.name}
          </Link>
          <span className="font-mono text-xs uppercase tracking-widest text-mute">Tools</span>
        </header>
        {children}
        <Grain />
      </body>
    </html>
  );
}

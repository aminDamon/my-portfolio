import type { Metadata } from "next";
import "../globals.css";
import { toolsFontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Setup",
  robots: { index: false, follow: false },
};

// Separate root layout so the setup tool is independent of the localised site.
export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-ready="true" className={toolsFontVariables} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

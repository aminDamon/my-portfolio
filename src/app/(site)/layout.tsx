import type { Metadata, Viewport } from "next";
import "lenis/dist/lenis.css";
import "../globals.css";
import { getSite } from "@/content/site";
import { siteFontVariables } from "@/lib/fonts";
import Cursor from "@/components/ui/Cursor";
import Grain from "@/components/ui/Grain";
import Nav from "@/components/ui/Nav";
import Preloader from "@/components/ui/Preloader";
import ScrollProgress from "@/components/ui/ScrollProgress";
import SmoothScroll from "@/components/ui/SmoothScroll";

export const viewport: Viewport = {
  themeColor: "#08080a",
  colorScheme: "dark",
};

export function generateMetadata(): Metadata {
  const { meta } = getSite();
  const images = meta.ogImage ? [meta.ogImage] : undefined;
  return {
    metadataBase: new URL(meta.domain ?? "http://localhost:3000"),
    title: meta.title,
    description: meta.description,
    icons: meta.favicon ? { icon: meta.favicon, apple: meta.favicon } : undefined,
    openGraph: { title: meta.title, description: meta.description, type: "website", locale: "en_US", images },
    twitter: { card: images ? "summary_large_image" : "summary", title: meta.title, description: meta.description, images },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const site = getSite();

  return (
    <html lang="en" dir="ltr" className={siteFontVariables} suppressHydrationWarning>
      {/* Browser extensions often inject attributes on <body> before hydration. */}
      <body suppressHydrationWarning>
        <noscript>
          <style>{`html{overflow:auto!important}[data-split]{visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll />
        <Cursor />
        <ScrollProgress />
        <Nav brand={site.preloader.name} nav={site.nav} />
        {children}
        <Preloader name={site.preloader.name} />
        <Grain />
      </body>
    </html>
  );
}

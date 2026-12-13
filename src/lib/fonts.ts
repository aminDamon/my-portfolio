import localFont from "next/font/local";

// Self-hosted (src/fonts) so builds and page loads never depend on Google Fonts.
const instrument = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
});
const inter = localFont({
  src: "../fonts/inter-tight-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});
const jetbrains = localFont({
  src: "../fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  display: "swap",
});
const vazir = localFont({
  src: "../fonts/vazirmatn-wght.woff2",
  weight: "100 900",
  variable: "--font-vazir",
  display: "swap",
});

const join = (...fonts: { variable: string }[]) => fonts.map((f) => f.variable).join(" ");

export const siteFontVariables = join(instrument, inter, jetbrains);
/** The private setup form is written in Persian, so it also loads Vazirmatn. */
export const toolsFontVariables = join(inter, jetbrains, vazir);

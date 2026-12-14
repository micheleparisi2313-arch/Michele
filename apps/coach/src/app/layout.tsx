import type { Metadata, Viewport } from "next";
import { Besley, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const besley = Besley({ variable: "--font-besley", subsets: ["latin"], weight: ["500", "700"], style: ["normal", "italic"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "MP Coaching", template: "%s · MP Coaching" },
  description: "Allenamento, alimentazione e progressi con il tuo coach. Metodo, cura, costanza.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1714" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={`${besley.variable} ${instrument.variable} ${plexMono.variable} h-full`}>
      <body className="min-h-full font-sans text-[15px] leading-normal">{children}</body>
    </html>
  );
}

import "./globals.css";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Instrument_Serif } from "next/font/google";
import { ConsoleEgg } from "@/components/console-egg";
import { PostHogProvider } from "@/components/posthog-provider";
import { ThemeProvider } from "next-themes";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://opentax.invaro.ai"),
  title: "OpenCanTax by Invaro | Turn any AI into a precise Canadian tax preparer",
  description:
    "The deterministic, open-source Canadian tax engine for AI agents. Federal T1 and all twelve provincial and territorial Form 428 jurisdictions, every line cited to the Income Tax Act or the CRA form it came from. One MCP URL, any agent.",
  authors: [{ name: "Invaro Inc." }],
  keywords: [
    "tax engine",
    "MCP server",
    "AI tax agent",
    "Canadian tax",
    "T1",
    "CRA",
    "deterministic tax computation",
    "open source tax software",
  ],
  openGraph: {
    title: "OpenCanTax: turn any AI into a precise Canadian tax preparer",
    description:
      "Deterministic and open-source: the federal T1 and all twelve provincial and territorial jurisdictions, every answer shipping a re-verifiable proof.",
    url: "https://opentax.invaro.ai",
    siteName: "OpenCanTax by Invaro",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OpenCanTax: turn any AI into a precise Canadian tax preparer",
    description:
      "Deterministic, open-source Canadian tax computation. Federal T1 plus every province and territory, with a proof you can verify offline.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}
    >
      <body className="font-sans">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <PostHogProvider>
            <ConsoleEgg />
            {children}
          </PostHogProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

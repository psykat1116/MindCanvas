import type { Metadata } from "next";
import "./globals.css";
import { instrument } from "@/lib/fonts";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { ThemeProvider } from "@/provider/ThemeProvider";
import { ConvexClientProvider } from "@/provider/ConvexProvider";
import ModelProvider from "@/provider/ModelProvider";
import Toaster from "@/components/Toaster";
import { Analytics } from "@vercel/analytics/next";
import { EdgeStoreProvider } from "@/lib/edgestore";

const siteUrl = "https://mind-canvas-one.vercel.app";
const title = "MindCanvas: A quiet place for everything on your mind";
const description =
  "Keep your notes, plans and documents together in one clean workspace. Nest pages inside pages, find anything fast, and share only what you choose.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s · MindCanvas",
  },
  description,
  openGraph: {
    title,
    description,
    siteName: "MindCanvas",
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    images: [
      {
        url: `${siteUrl}/OpenGraph.png`,
        width: 2400,
        height: 1260,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  authors: {
    name: "Saikat Samanta",
    url: "https://portfolio-one-gilt-34.vercel.app/",
  },
  keywords: ["note keeper", "notion clone", "notion clone github"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={instrument.variable}
      suppressHydrationWarning
    >
      <body>
        <ConvexClientProvider>
          <EdgeStoreProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
              storageKey={THEME_STORAGE_KEY}
            >
              <Toaster />
              <ModelProvider />
              {children}
              <Analytics />
            </ThemeProvider>
          </EdgeStoreProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}

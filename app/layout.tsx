import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Babycon — Premium baby essentials, thoughtfully made",
    template: "%s | Babycon",
  },
  description:
    "Premium baby essentials, thoughtfully made in small batches in Chennai. Soft muslin, gentle cottons and heirloom-quality pieces for your little one's first chapters.",
  keywords: [
    "premium baby clothes India",
    "muslin baby essentials",
    "newborn gifts",
    "baby girl dresses",
    "baby boy outfits",
    "baby blankets",
    "newborn combo sets",
    "babycon",
  ],
  applicationName: "Babycon",
  authors: [{ name: "Babycon" }],
  creator: "Babycon",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Babycon",
    title: "Babycon — Premium baby essentials, thoughtfully made",
    description:
      "Soft muslin, gentle cottons and heirloom-quality pieces for your little one's first chapters.",
    images: [{ url: "/images/banners/hero-1.jpg", width: 900, height: 1100, alt: "Babycon premium baby essentials" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Babycon — Premium baby essentials, thoughtfully made",
    description:
      "Soft muslin, gentle cottons and heirloom-quality pieces for your little one's first chapters.",
    images: ["/images/banners/hero-1.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${sans.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}

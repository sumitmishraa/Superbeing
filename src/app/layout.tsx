import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Instrument_Serif, Mukta } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchPalette } from "@/components/layout/SearchPalette";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { NewsletterPopup } from "@/components/layout/NewsletterPopup";
import { QuickShop } from "@/components/layout/QuickShop";
import { Providers } from "@/components/layout/Providers";
import { GuideLauncher } from "@/components/sb/GuideLauncher";
import { JsonLd, organizationLd, websiteLd } from "@/lib/jsonld";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Headlines: Bricolage Grotesque (optical sizes, warm grotesk). Text: Instrument Sans. Short
// editorial accents: Instrument Serif italic. Hindi: Mukta, loaded only when Devanagari appears.
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz"], display: "swap" });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap" });
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["italic", "normal"], display: "swap" });
const mukta = Mukta({ variable: "--font-mukta", subsets: ["devanagari"], weight: ["400", "600", "700"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Superbeing Nutrition · Formulas for one specific need",
    template: "%s · Superbeing Nutrition",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Descriptive terms only: no health claims.
  keywords: [
    "Superbeing Nutrition",
    "food supplements India",
    "nutrition supplements",
    "every dose on the label",
    "transparent supplement labels",
    "vegetarian supplements",
    "Nuvexa Biotech",
    "Bengaluru",
  ],
  authors: [{ name: "Nuvexa Biotech Pvt. Ltd." }],
  creator: "Nuvexa Biotech Pvt. Ltd.",
  publisher: "Nuvexa Biotech Pvt. Ltd.",
  category: "shopping",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_NAME,
    title: "Superbeing Nutrition · Formulas for one specific need",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Superbeing Nutrition · Formulas for one specific need",
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }],
    apple: [{ url: "/brand/superbeing-logo.webp" }],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#f7f4ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${bricolage.variable} ${instrument.variable} ${instrumentSerif.variable} ${mukta.variable}`} suppressHydrationWarning>
      <body>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <Providers>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileTabBar />
          <MenuOverlay />
          <SearchPalette />
          <CartDrawer />
          <QuickShop />
          <NewsletterPopup />
          <GuideLauncher />
        </Providers>
      </body>
    </html>
  );
}

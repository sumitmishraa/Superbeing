import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter_Tight, Instrument_Serif, Mukta, Fraunces } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchPalette } from "@/components/layout/SearchPalette";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { QuickShop } from "@/components/layout/QuickShop";
import { Providers } from "@/components/layout/Providers";
import { GuideLauncher } from "@/components/sb/GuideLauncher";
import { ThemePicker } from "@/components/sb/ThemePicker";
import { Measure } from "@/components/sb/Measure";
import { THEME_SCRIPT } from "@/lib/theme";
import { MODE_SCRIPT } from "@/lib/modes";
import { JsonLd, organizationLd, websiteLd } from "@/lib/jsonld";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Headlines: Plus Jakarta Sans (clean clinical-modern grotesk). Text: Inter Tight. Short
// editorial accents: Instrument Serif italic. Hindi: Mukta, loaded only when Devanagari appears.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], display: "swap" });
const instrumentSerif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["italic", "normal"], display: "swap" });
// Beadlet Warm theme headlines. Not preloaded: only that theme uses it.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap", preload: false });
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
  themeColor: "#f5f8fd",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${jakarta.variable} ${interTight.variable} ${instrumentSerif.variable} ${fraunces.variable} ${mukta.variable}`} data-theme="blue" suppressHydrationWarning>
      <head>
        {/* Applies the saved or shared theme before first paint (see src/lib/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Applies the saved experience mode (Express, Calm, Accessible…) before first paint (src/lib/modes.ts). */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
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
          {/* No email popup (FIRSTLABEL is already automatic). SuperGuide's launcher hides itself on
              /guide, /admin, /checkout and /cart and lifts above the mobile bars. */}
          <GuideLauncher />
          <ThemePicker />
          <Measure />
        </Providers>
      </body>
    </html>
  );
}

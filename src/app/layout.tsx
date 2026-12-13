/**
 * Root layout: fonts, global metadata defaults, skip link, header, footer,
 * analytics and site-wide structured data (Person, Organization, WebSite).
 *
 * Fonts are loaded with next/font/google, which downloads and self-hosts the
 * WOFF2 files at build time, subsets to Latin and sets font-display: swap.
 */
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Bebas_Neue, Manrope } from "next/font/google";
import { EditMode } from "@/components/cms/EditMode";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipLink } from "@/components/layout/SkipLink";
import { GoogleAnalytics } from "@/components/seo/GoogleAnalytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { getContent } from "@/lib/cms/content";
import { publicEnv, siteUrl } from "@/lib/env";
import { feedAlternate } from "@/lib/metadata";
import {
  aicnSchema,
  dioriteSchema,
  organizationSchema,
  personSchema,
  websiteSchema,
} from "@/lib/schema";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const manrope = Manrope({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo, site } = await getContent();
  return {
    metadataBase: new URL(siteUrl),
    alternates: { types: feedAlternate },
    title: {
      default: seo.home.title,
      template: `%s | ${site.name}`,
    },
    description: seo.home.description,
    applicationName: site.name,
    authors: [{ name: site.name, url: siteUrl }],
    creator: site.name,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      siteName: site.name,
      locale: "en_GB",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false, email: false, address: false },
    ...(publicEnv.googleSiteVerification
      ? { verification: { google: publicEnv.googleSiteVerification } }
      : {}),
  };
}

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const content = await getContent();
  const { site } = content;
  return (
    <html lang="en" className={`${bebas.variable} ${manrope.variable}`}>
      <body className="surface-black flex min-h-svh flex-col">
        <SkipLink />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Suspense fallback={null}>
          <EditMode />
        </Suspense>
        <JsonLd
          data={[
            personSchema(site, content.home.hero.imageMobile),
            websiteSchema(site),
            dioriteSchema(site),
            organizationSchema(site),
            aicnSchema(site),
          ]}
        />
        {publicEnv.gaMeasurementId && (
          <GoogleAnalytics measurementId={publicEnv.gaMeasurementId} />
        )}
      </body>
    </html>
  );
}

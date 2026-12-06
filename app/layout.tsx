import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_ORIGIN } from "@/lib/seo";
import "./globals.css";

const socialImage = "/social-card.svg";
const pageTitle = "AI Consulting for Business | AI Integration Services";
const pageDescription =
  "Business AI consulting: integrate three selected platforms across 3–4 projects, with a human-led handoff. $8,000 upfront; $1,000/month support starts day 30.";
const organizationId = `${SITE_ORIGIN}/#organization`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: "/" },
  keywords: [
    "AI consulting",
    "AI integration for business",
    "business AI integration",
    "AI workflow automation",
    "business process automation",
    "AI implementation services",
  ],
  icons: { icon: "/icon.svg" },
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
    type: "website",
    siteName: "AI Consulting",
    url: "/",
    title: pageTitle,
    description: pageDescription,
    images: [{ url: socialImage, width: 1200, height: 630, alt: "AI Consulting — practical AI integration for business" }],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [socialImage],
  },
};

const structuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: "AI Consulting",
      url: SITE_ORIGIN,
      email: "hello@aiconsulting.com",
      logo: `${SITE_ORIGIN}/icon.svg`,
      image: `${SITE_ORIGIN}${socialImage}`,
    },
    {
      "@type": "Service",
      "@id": `${SITE_ORIGIN}/#ai-consulting-service`,
      name: "AI Consulting for Business",
      serviceType: "AI consulting and business workflow integration",
      description:
        "A scoped engagement to assess three selected AI platforms, integrate three to four agreed business projects, and hand off practical operating guidance with ongoing monitoring, maintenance, and optimization.",
      provider: { "@id": organizationId },
      audience: { "@type": "BusinessAudience", audienceType: "Businesses" },
    },
  ],
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
        {children}
      </body>
    </html>
  );
}

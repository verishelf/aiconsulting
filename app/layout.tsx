import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const socialImage = "https://files.manuscdn.com/user_upload_by_module/session_file/310519664123142647/AbmiQOedbMVNvBkp.svg";

export const metadata: Metadata = {
  title: "AI Consulting — Practical AI Integration for Business",
  description:
    "Integrate three selected AI platforms across three to four agreed business projects: $8,000 upfront, then $1,000 monthly for monitoring, maintenance, and optimization starting 30 days after payment.",
  keywords: [
    "AI consulting",
    "AI integration for business",
    "business process automation",
    "AI implementation",
  ],
  icons: { icon: "/icon.svg" },
  openGraph: {
    type: "website",
    siteName: "AI Consulting",
    title: "AI Consulting — Practical AI Integration for Business",
    description:
      "Integrate three selected AI platforms across three to four agreed business projects: $8,000 upfront, then $1,000 monthly for monitoring, maintenance, and optimization starting 30 days after payment.",
    images: [{ url: socialImage, alt: "AI Consulting — a practical AI integration engagement for $8,000" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Consulting — Practical AI Integration for Business",
    description:
      "Integrate three selected AI platforms across three to four agreed business projects: $8,000 upfront, then $1,000 monthly for monitoring, maintenance, and optimization starting 30 days after payment.",
    images: [socialImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

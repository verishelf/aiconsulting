import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const socialImage = "https://files.manuscdn.com/user_upload_by_module/session_file/310519664123142647/AbmiQOedbMVNvBkp.svg";

export const metadata: Metadata = {
  title: "AI Consulting — Practical AI Integration for Business",
  description:
    "A focused, fixed-fee AI integration engagement for businesses ready to put practical AI to work. One scoped implementation for $8,000.",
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
      "A focused, fixed-fee AI integration engagement for businesses ready to put practical AI to work. One scoped implementation for $8,000.",
    images: [{ url: socialImage, alt: "AI Consulting — a practical AI integration engagement for $8,000" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Consulting — Practical AI Integration for Business",
    description:
      "A focused, fixed-fee AI integration engagement for businesses ready to put practical AI to work. One scoped implementation for $8,000.",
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

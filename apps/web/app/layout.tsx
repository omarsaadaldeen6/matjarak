import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "متجرَك | منصة إدارة متاجر عربية",
    template: "%s · متجرَك",
  },
  description:
    "متجرَك منصة عربية لإدارة المتاجر: مبيعات، مخزون، عملاء، فواتير ومصروفات وتقارير، مع فريق وصلاحيات لكل متجر.",
  applicationName: "متجرَك",
  keywords: ["إدارة متاجر", "نظام كاشير", "مخزون", "فواتير", "متجر إلكتروني", "Matjarak"],
  robots: { index: true, follow: true },
  openGraph: {
    title: "متجرَك | منصة إدارة متاجر عربية",
    description: "كل ما يحتاجه متجرك في مكان واحد — مبيعات، مخزون، فريق وتقارير.",
    type: "website",
    locale: "ar_SY",
    siteName: "متجرَك",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a2029",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
import type { Metadata, Viewport } from "next";
import { Atma } from "next/font/google";
import "@fontsource-variable/noto-sans-bengali/wght.css";
import "@fontsource-variable/noto-serif-bengali/wght.css";
import "./globals.css";

const atma = Atma({
  weight: "500",
  subsets: ["bengali", "latin"],
  variable: "--font-atma",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://stand-with-waki.vercel.app"
  ),
  title: "Waki-এর মায়ের চিকিৎসায় পাশে দাঁড়ান | Stand with Waki",
  description:
    "Waki As Sami-এর মায়ের ব্রেস্ট ক্যানসারের চিকিৎসায় সহযোগিতা করুন। প্রথম লক্ষ্য ১৫ জানুয়ারির মধ্যে ৳১২ লাখ।",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "A little support. A lot of hope. | Stand with Waki",
    description:
      "First milestone: ৳12 lakh by Jan 15 for Waki As Sami’s mother’s treatment (৳5.50 lakh already collected).",
    type: "website",
    locale: "bn_BD",
    alternateLocale: ["en_US"],
    siteName: "Stand with Waki",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stand with Waki’s mother",
    description:
      "First milestone: ৳12 lakh by Jan 15 (৳5.50 lakh already collected).",
  },
  referrer: "no-referrer",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#f8f7f0",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn-BD" className={atma.variable}>
      <body>{children}</body>
    </html>
  );
}

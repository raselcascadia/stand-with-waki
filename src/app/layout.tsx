import type { Metadata, Viewport } from "next";
import "@fontsource-variable/noto-sans-bengali/wght.css";
import "@fontsource-variable/noto-serif-bengali/wght.css";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://stand-with-waki.vercel.app"
  ),
  title: "Waki-এর মায়ের চিকিৎসায় পাশে দাঁড়ান | Stand with Waki",
  description:
    "Waki As Sami-এর মায়ের ক্যানসার চিকিৎসার জন্য সহযোগিতা করুন। A personal fundraiser supporting treatment for Waki As Sami’s mother.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "A little support. A lot of hope. | Stand with Waki",
    description:
      "Help us raise ৳5 lakh for Waki As Sami’s mother’s treatment. Every contribution matters.",
    type: "website",
    locale: "bn_BD",
    alternateLocale: ["en_US"],
    siteName: "Stand with Waki",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stand with Waki’s mother",
    description:
      "A personal fundraiser for treatment. Our goal on this page: ৳5 lakh.",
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
    <html lang="bn-BD">
      <body>{children}</body>
    </html>
  );
}

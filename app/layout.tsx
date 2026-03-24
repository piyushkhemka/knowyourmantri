import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KnowYourMantri — Find Your Representatives",
  description:
    "Enter your pincode to find your MP, MLA, District Magistrate, Mayor, and more — all in one place. Covering all 543 Lok Sabha constituencies across India.",
  keywords: [
    "India representatives",
    "pincode lookup",
    "MP",
    "MLA",
    "District Magistrate",
    "Lok Sabha",
    "Vidhan Sabha",
    "election",
    "India",
  ],
  authors: [{ name: "KnowYourMantri" }],
  openGraph: {
    title: "KnowYourMantri — Find Your Representatives",
    description:
      "Enter your pincode to find your MP, MLA, District Magistrate, Mayor, and more — all in one place.",
    type: "website",
    locale: "en_IN",
    siteName: "KnowYourMantri",
  },
  twitter: {
    card: "summary_large_image",
    title: "KnowYourMantri — Find Your Representatives",
    description:
      "Enter your pincode to find your MP, MLA, District Magistrate, Mayor, and more.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FF6600",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}

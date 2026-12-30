import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { MotionProvider } from "@/components/MotionProvider";
import { PublicChromeGate } from "@/components/PublicChromeGate";
import { SITE_CONFIG } from "@/data/site";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Grand Moments | Luxury Function Halls & Wedding Venues",
    template: "%s | Grand Moments Function Halls",
  },
  description: SITE_CONFIG.description,
  keywords: [
    "Grand Moments",
    "function hall Visakhapatnam",
    "luxury wedding venue India",
    "banquet hall",
    "convention hall",
    "outdoor wedding lawn",
    "marriage hall",
    "reception venue",
  ],
  openGraph: {
    title: "Grand Moments | Celebrate Life's Biggest Moments With Us",
    description: SITE_CONFIG.subtitle,
    type: "website",
    locale: "en_IN",
    siteName: SITE_CONFIG.businessName,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${poppins.variable} scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-[#F8F4ED] text-[#30251E] font-sans antialiased">
        <MotionProvider>
          <PublicChromeGate>
            <Navbar />
          </PublicChromeGate>
          <main className="flex-1">{children}</main>
          <PublicChromeGate>
            <Footer />
            <FloatingWhatsApp />
          </PublicChromeGate>
        </MotionProvider>
      </body>
    </html>
  );
}

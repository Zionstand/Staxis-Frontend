import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Head from "next/head";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/ThemeProvider";

const outfits = Outfit({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "Zionstand Care+ | Zionstand Digital Technologies",
    template: "%s | Zionstand Digital Technologies",
  },
  description:
    "In a world where digital transformation is no longer optional, we empower organizations to thrive in the digital age. At ZDT, we transform complex technological challenges into seamless solutions that drive meaningful business outcomes. Partner with us to unlock your organization's full potential in the digital landscape.",
  keywords: [
    "Zionstand Digital Technologies",
    "simplify complexity",
    "ZDT",
    "Cultural Integration",
    "Technology Innovation",
    "Tomiwa Adelae",
    "Tomiwa",
    "Adelae",
  ],
  metadataBase: new URL("https://care.zionstand.com"), // Update to your actual domain
  authors: [{ name: "Zionstand Digital Technologies" }],
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://care.zionstand.com",
    siteName: "Zionstand Digital Technologies",
    title: "Zionstand Care+ | Zionstand Digital Technologies",
    description:
      "In a world where digital transformation is no longer optional, we empower organizations to thrive in the digital age. At ZDT, we transform complex technological challenges into seamless solutions that drive meaningful business outcomes. Partner with us to unlock your organization's full potential in the digital landscape.",
    images: [
      {
        url: "/assets/images/og-image.png", // Recommended: Use a high-res image of an oil rig or the logo on a dark background
        width: 1200,
        height: 630,
        alt: "Zionstand Digital Technologies - Aspiring to Greatness",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zionstand Digital Technologies | Energy & Innovation",
    description:
      "In a world where digital transformation is no longer optional, we empower organizations to thrive in the digital age. At ZDT, we transform complex technological challenges into seamless solutions that drive meaningful business outcomes. Partner with us to unlock your organization's full potential in the digital landscape.",
    images: ["/assets/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Head>
        <meta property="og:image" content="/assets/images/og-image.png" />
        <meta property="og:image" content="/assets/images/og-image.png" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, user-scalable=no"
        />
        <meta
          data-n-head="ssr"
          data-hid="viewport"
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, maximum-scale=1"
        />
      </Head>
      <body className={`${outfits.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}

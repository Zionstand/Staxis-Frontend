import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
// STAXIS design-system fonts. Loaded once at the root Server Component so
// `--font-display`, `--font-body`, and `--font-mono` are available across every
// surface (.staxis-marketing, .staxis-auth, .staxis-app, .onboarding-page).
import { fraunces, inter, jetbrainsMono } from "./fonts";

const BASE_URL = "https://staxis.zionstand.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Staxis by ZDT | Zionstand Digital Technologies",
    template: "%s | Staxis by ZDT",
  },
  description:
    "Staxis by Zionstand Digital Technologies is a managed digital-support platform for Nigerian businesses — website care, IT infrastructure support, and data intelligence.",
  keywords: [
    "Staxis",
    "Zionstand Digital Technologies",
    "ZDT",
    "managed IT support Nigeria",
    "website care Nigeria",
    "digital support Nigeria",
    "IT infrastructure support",
    "data intelligence Nigeria",
    "managed digital services",
  ],
  metadataBase: new URL(BASE_URL),
  authors: [{ name: "Zionstand Digital Technologies" }],
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: BASE_URL,
    siteName: "Staxis by Zionstand Digital Technologies",
    title: "Staxis by ZDT | Managed Digital Support for Nigerian Businesses",
    description:
      "Staxis by Zionstand Digital Technologies is a managed digital-support platform for Nigerian businesses — website care, IT infrastructure support, and data intelligence.",
    images: [
      {
        url: "/assets/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Staxis by Zionstand Digital Technologies",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Staxis by ZDT | Managed Digital Support for Nigerian Businesses",
    description:
      "Staxis by Zionstand Digital Technologies is a managed digital-support platform for Nigerian businesses — website care, IT infrastructure support, and data intelligence.",
    images: ["/assets/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Zionstand Digital Technologies",
  alternateName: "ZDT",
  url: BASE_URL,
  logo: `${BASE_URL}/assets/images/logo.png`,
  contactPoint: {
    "@type": "ContactPoint",
    email: "staxis@zionstand.com",
    contactType: "customer service",
    areaServed: "NG",
    availableLanguage: "English",
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Staxis by Zionstand Digital Technologies",
  url: BASE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${BASE_URL}/blog?search={search_term_string}`,
    "query-input": "required name=search_term_string",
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
      className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-center" />
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </body>
    </html>
  );
}

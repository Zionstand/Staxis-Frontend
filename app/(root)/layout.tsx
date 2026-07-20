import React from "react";
import "../marketing.css";
// `.legal-body` / `.about-page` prose styles — shared with /sla, /ndpr, /about
// so the legal pages here read identically to the ones in (marketing).
import "../(marketing)/(company)/company.css";
import { fraunces, inter, jetbrainsMono } from "../fonts";
import { PromoBar } from "@/components/marketing/PromoBar";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";

/**
 * Public pages that aren't part of the redesigned marketing set — /blog,
 * /blog/[slug], /audit, /privacy, /terms — now share the SAME shell as the
 * rest of the site: the STAXIS PromoBar + Nav + Footer inside the
 * `.staxis-marketing` scope, with the design-system fonts.
 *
 * (Previously these used the old components/Header + components/Footer, so a
 * visitor jumped between two different-looking sites.)
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`staxis-marketing ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <PromoBar />
      <Nav />
      {children}
      <Footer />
    </div>
  );
}

import "../marketing.css";
import { fraunces, inter, jetbrainsMono } from "../fonts";
import { PromoBar } from "@/components/marketing/PromoBar";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { DeferredMarketingMotion } from "@/components/marketing/motion/DeferredMarketingMotion";
import { JotformAgent } from "@/components/JotformAgent";

/**
 * Marketing shell — shared by the landing page and (once built) on-demand plus
 * the four solution pages.
 *
 * Deliberately a sibling of (root) rather than a change to it: (root)/layout.tsx
 * still wraps /blog, /privacy, /terms and /audit in the OLD Header/Footer, and
 * those have no design reference yet. Swapping that layout would drag the new
 * nav onto four un-redesigned pages.
 *
 * The optional GSAP motion layer loads after interaction. All server-rendered
 * content stays visible before hydration and if that enhancement never loads.
 * The sections remain Server Components; dashboard routes do not load GSAP.
 */
export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`staxis-marketing ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <DeferredMarketingMotion />
      <PromoBar />
      <Nav />
      {children}
      <Footer />
      <JotformAgent />
    </div>
  );
}

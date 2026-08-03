import "../marketing.css";
import { fraunces, inter, jetbrainsMono } from "../fonts";
import { PromoBar } from "@/components/marketing/PromoBar";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { MotionGate } from "@/components/marketing/motion/MotionGate";
import { MarketingMotion } from "@/components/marketing/motion/MarketingMotion";

/**
 * Marketing shell — shared by the landing page and (once built) on-demand plus
 * the four solution pages.
 *
 * Deliberately a sibling of (root) rather than a change to it: (root)/layout.tsx
 * still wraps /blog, /privacy, /terms and /audit in the OLD Header/Footer, and
 * those have no design reference yet. Swapping that layout would drag the new
 * nav onto four un-redesigned pages.
 *
 * The three font families are loaded here rather than in the root layout so
 * Next only preloads them on marketing routes — the dashboard keeps Outfit and
 * downloads none of this.
 *
 * The GSAP motion layer is scoped here for the same reason: MotionGate must run
 * before first paint, and MarketingMotion drives every scroll reveal on these
 * routes off `data-*` attributes so the sections themselves stay static Server
 * Components. Neither is mounted for the dashboards — see the note in
 * useScrollReveal.
 */
export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div
      className={`staxis-marketing ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <MotionGate />
      <MarketingMotion />
      <PromoBar />
      <Nav />
      {children}
      <Footer />
    </div>
  );
}

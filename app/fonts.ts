import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";

// The STAXIS marketing type system. Loaded from the marketing layout rather than
// the root layout so these three families are only preloaded on marketing routes
// and never dragged onto the app/dashboard pages, which still use Outfit.

// Fraunces is variable on both wght and opsz. next/font only ships the weight
// axis by default, so opsz must be requested explicitly — the design leans on
// `font-variation-settings: 'opsz' 144` for every display heading, and without
// the axis that declaration silently does nothing.
export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-display",
});

// latin-ext carries the Naira sign (U+20A6); "latin" alone does not, so prices
// fell back to a system font. Browsers fetch that file only on pages using it.
export const inter = Inter({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-body",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

"use client";

import dynamic from "next/dynamic";
import "../../checkout/checkout.css";

// Client-only: react-paystack reads `window` on import. See checkout/page.tsx.
const QuoteClient = dynamic(() => import("./QuoteClient"), {
  ssr: false,
  loading: () => (
    <div className="ondemand-page">
      <div className="co-loading">Looking up your request…</div>
    </div>
  ),
});

export default function GuestQuotePage() {
  return <QuoteClient />;
}

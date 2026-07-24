"use client";

import dynamic from "next/dynamic";
import "../../checkout/checkout.css";

// Client-only: react-paystack reads `window` on import. See checkout/page.tsx.
const TrackOrderClient = dynamic(() => import("./TrackOrderClient"), {
  ssr: false,
  loading: () => (
    <div className="ondemand-page">
      <div className="co-loading">Looking up your order…</div>
    </div>
  ),
});

export default function TrackOrderPage() {
  return <TrackOrderClient />;
}

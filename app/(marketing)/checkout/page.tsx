"use client";

import dynamic from "next/dynamic";
import "./checkout.css";

// react-paystack touches `window` at module scope, so anything that imports it
// has to stay out of the server render — same ssr:false pattern as
// on-demand/checkout/page.tsx.
const CheckoutClient = dynamic(() => import("./CheckoutClient"), {
  ssr: false,
  loading: () => (
    <div className="plans-checkout-page">
      <div className="pco-loading">Loading your order…</div>
    </div>
  ),
});

export default function PlanCheckoutPage() {
  return <CheckoutClient />;
}

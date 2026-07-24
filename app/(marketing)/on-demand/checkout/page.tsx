"use client";

import dynamic from "next/dynamic";
import "./checkout.css";

// react-paystack touches `window` at module scope, so anything that imports it
// has to stay out of the server render — hence ssr:false rather than a plain
// import. Same pattern on the track and quote pages.
const CheckoutClient = dynamic(() => import("./CheckoutClient"), {
  ssr: false,
  loading: () => (
    <div className="ondemand-page">
      <div className="co-loading">Loading checkout…</div>
    </div>
  ),
});

export default function GuestCheckoutPage() {
  return <CheckoutClient />;
}

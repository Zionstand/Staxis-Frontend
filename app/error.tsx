"use client";

import { useEffect } from "react";
import Link from "next/link";
import { captureClientException } from "@/lib/sentry";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureClientException(error);
  }, [error]);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#FAF7F1",
        color: "#0A0A0F",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        fontFamily:
          "var(--font-body), 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 460,
          width: "100%",
          background: "#FFFFFF",
          border: "1px solid rgba(10, 10, 15, 0.12)",
          borderRadius: 16,
          padding: "36px 32px",
          boxShadow: "0 20px 50px rgba(10, 10, 15, 0.06)",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "#B01E28",
            color: "#F5F2EC",
            fontFamily: "var(--font-mono), monospace",
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 20,
          }}
        >
          S
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display), 'Fraunces', Georgia, serif",
            fontSize: 28,
            fontWeight: 500,
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
            marginBottom: 10,
          }}
        >
          Something went wrong
        </h1>
        <p
          style={{
            fontSize: 14.5,
            lineHeight: 1.6,
            color: "rgba(10, 10, 15, 0.65)",
            marginBottom: 24,
          }}
        >
          We hit an unexpected issue loading this view. Try again or return to
          the homepage.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={reset}
            style={{
              background: "#B01E28",
              color: "#F5F2EC",
              border: "none",
              borderRadius: 8,
              padding: "10px 18px",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <Link
            href="/"
            style={{
              background: "transparent",
              color: "#0A0A0F",
              border: "1px solid rgba(10, 10, 15, 0.16)",
              borderRadius: 8,
              padding: "10px 18px",
              fontSize: 14,
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}

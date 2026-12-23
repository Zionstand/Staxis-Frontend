"use client";

import { useEffect } from "react";
import { captureClientException } from "@/lib/sentry";

export default function GlobalError({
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
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#FAF7F1",
          color: "#0A0A0F",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 20px",
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
              fontFamily: "ui-monospace, monospace",
              fontWeight: 700,
              fontSize: 16,
              marginBottom: 20,
            }}
          >
            S
          </div>
          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontSize: 28,
              fontWeight: 500,
              lineHeight: 1.2,
              margin: "0 0 10px",
            }}
          >
            Application error
          </h1>
          <p
            style={{
              fontSize: 14.5,
              lineHeight: 1.6,
              color: "rgba(10, 10, 15, 0.65)",
              margin: "0 0 24px",
            }}
          >
            STAXIS encountered a critical rendering error. Reload to recover
            your session.
          </p>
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
            Reload page
          </button>
        </div>
      </body>
    </html>
  );
}

import Link from "next/link";

export default function NotFound() {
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
            fontFamily: "var(--font-mono), monospace",
            fontSize: 12,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#B01E28",
            marginBottom: 12,
          }}
        >
          404 · Not found
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display), 'Fraunces', Georgia, serif",
            fontSize: 30,
            fontWeight: 500,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            marginBottom: 10,
          }}
        >
          We couldn&apos;t find that page.
        </h1>
        <p
          style={{
            fontSize: 14.5,
            lineHeight: 1.6,
            color: "rgba(10, 10, 15, 0.65)",
            marginBottom: 24,
          }}
        >
          The link may have moved or expired. Head back to the STAXIS homepage
          or open your workspace.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link
            href="/"
            style={{
              background: "#B01E28",
              color: "#F5F2EC",
              borderRadius: 8,
              padding: "10px 18px",
              fontSize: 14,
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            Go home
          </Link>
          <Link
            href="/dashboard"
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
            Client dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

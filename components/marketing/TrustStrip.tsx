/* eslint-disable @next/next/no-img-element */

// Compliance glyphs for the standards that have no brand logo.
function ShieldGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m9 12 2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CertGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m9 9 2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 14 7 22l5-2.5L17 22l-1.5-8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// The founder wants these exact text labels kept, now with a mark beside each
// for recognition. Brand logos where they exist; a compliance glyph otherwise.
const BADGES = [
  { label: "Microsoft Partner Network", logo: "/logos/microsoft.svg" },
  { label: "NDPR Data Protection Act 2023", glyph: "shield" as const },
  { label: "ISO 27001 aligned", glyph: "cert" as const },
  { label: "Zoho Authorised Partner", logo: "/logos/zoho.svg" },
];

export function TrustStrip() {
  return (
    <section className="trust-strip">
      <div className="mk-container trust-inner" data-reveal>
        <div className="trust-label">Governed by</div>
        <div className="trust-badges">
          {BADGES.map((b) => (
            <span key={b.label}>
              {b.logo ? (
                <span className="trust-logo-tile">
                  <img src={b.logo} alt="" aria-hidden />
                </span>
              ) : (
                <span className="trust-glyph">
                  {b.glyph === "shield" ? <ShieldGlyph /> : <CertGlyph />}
                </span>
              )}
              {b.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

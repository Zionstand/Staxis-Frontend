/* eslint-disable @next/next/no-img-element */
/**
 * Provider suite logo strip — the platforms STAXIS manages. Uses local SVG
 * brand marks under /public/logos (Brandfetch's Logo Link isn't authorized for
 * this key, so it can't serve these). Plain <img>, not next/image, because the
 * optimizer rejects SVGs without dangerouslyAllowSVG. Enlarged per the founder.
 *
 * "Webmail" is a category, not a brand; cPanel stands in for it, matching the
 * on-demand copy ("Google, Microsoft, cPanel, Zoho").
 */
const SUITES = [
  { name: "Microsoft 365", logo: "/logos/microsoft.svg" },
  { name: "Google Workspace", logo: "/logos/google.svg" },
  { name: "Zoho", logo: "/logos/zoho.svg" },
  { name: "cPanel webmail", logo: "/logos/cpanel.svg" },
];

export function SuiteStrip() {
  return (
    <section className="suite-strip">
      <div className="mk-container suite-inner" data-reveal>
        <div className="suite-label">Suites we run</div>
        <div className="suite-logos">
          {SUITES.map((s) => (
            <span className="suite-item" key={s.name}>
              <span className="suite-logo-tile">
                <img className="suite-logo" src={s.logo} alt={s.name} />
              </span>
              {s.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

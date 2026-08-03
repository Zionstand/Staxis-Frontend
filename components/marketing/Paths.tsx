const MANAGED_FEATURES = [
  "Predictable monthly cost, no surprise bills",
  "Named engineers who learn your environment",
  "Monthly reports and quarterly strategy reviews",
  "All four service tracks available, mix and match",
];

const ONDEMAND_FEATURES = [
  "Fixed scope, fixed price, fixed timeline",
  "Delivered by the same senior engineers",
  "Full documentation and handover included",
  "Optional retainer to keep it running after delivery",
];

export function Paths() {
  return (
    <section className="paths" id="paths">
      <div className="mk-container">
        <div className="paths-header" data-reveal>
          <span className="eyebrow">Choose your entry</span>
          <h2 className="display-lg">Two ways to work with STAXIS.</h2>
          <p className="body-lg">
            Subscribe for ongoing management, or bring us in for a specific
            project. Both routes give you the same senior engineers.
          </p>
        </div>

        <div className="paths-grid">
          <div className="path-card" data-reveal>
            <div className="path-tag">Path 01 — Managed</div>
            <h3 className="display-md">Ongoing infrastructure under SLA.</h3>
            <p className="body-md">
              Your IT department, without the payroll. We handle it. You focus on
              your business.
            </p>
            <ul className="path-list">
              {MANAGED_FEATURES.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="path-price">
              <span className="from">From</span>
              <span className="value">₦60,000</span>
              <span className="from">/month</span>
            </div>
            <div className="path-cta">
              <a href="#pricing" className="btn btn-ghost">
                Compare managed plans →
              </a>
            </div>
          </div>

          <div className="path-card dark" data-reveal>
            <div className="path-tag">Path 02 — On-demand</div>
            <h3 className="display-md" style={{ color: "var(--bone)" }}>
              One-off projects, fixed scope.
            </h3>
            <p className="body-md on-dark">
              Migration, audit, tenant setup, dashboard build, workshop. You know
              what you need. We deliver and hand over.
            </p>
            <ul className="path-list">
              {ONDEMAND_FEATURES.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="path-price">
              <span className="from">From</span>
              <span className="value" style={{ color: "var(--bone)" }}>
                ₦75,000
              </span>
              <span className="from">/project</span>
            </div>
            <div className="path-cta">
              <a href="#ondemand" className="btn btn-ghost on-dark">
                Browse on-demand →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

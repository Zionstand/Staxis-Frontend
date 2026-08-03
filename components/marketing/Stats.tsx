type Stat = { value: string; unit: string; label: string; desc: string };

const STATS: Stat[] = [
  {
    value: "99.9",
    unit: "%",
    label: "Uptime target",
    desc: "Measured monthly across managed infrastructure.",
  },
  {
    value: "<2",
    unit: "hr",
    label: "Critical response",
    desc: "System down, breach, business-critical failure.",
  },
  {
    value: "48",
    unit: "hr",
    label: "From onboarding to protected",
    desc: "Audit, hardening, backups, monitoring live.",
  },
  {
    value: "100",
    unit: "+",
    label: "Businesses managed",
    desc: "Across Lagos, Abuja, and Port Harcourt.",
  },
];

export function Stats() {
  return (
    <section className="stats-section">
      <div className="mk-container">
        <div className="stats-header" data-reveal>
          <span className="eyebrow">The floor we don&apos;t drop below</span>
          <h2 className="display-lg">
            A managed service <span className="italic-hl">is only as good</span>{" "}
            as its numbers.
          </h2>
        </div>
        <div className="stats-grid">
          {STATS.map((s) => (
            <div className="stat" key={s.label} data-reveal>
              <div className="stat-value">
                {/* data-count both marks this for the count-up and carries the
                    target. The real figure stays the rendered text, so it is
                    what crawlers and no-JS visitors get — see useCountUp. */}
                <span data-count={s.value}>{s.value}</span>
                <span className="unit">{s.unit}</span>
              </div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

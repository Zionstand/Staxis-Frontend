type SlaItem = { value: string; unit: string; label: string; desc: string };

const ITEMS: SlaItem[] = [
  { value: "<2", unit: "hr", label: "Critical response", desc: "System down or breach detected." },
  { value: "<4", unit: "hr", label: "System restoration", desc: "Full recovery from verified backup." },
  { value: "99.9", unit: "%", label: "Uptime target", desc: "Measured monthly, credits if missed." },
  { value: "30", unit: "d", label: "Satisfaction guarantee", desc: "Not happy in month one? Full refund." },
];

export function Sla() {
  return (
    <section className="sla">
      <div className="mk-container">
        <div className="sla-panel">
          <div className="sla-header" data-reveal>
            <div>
              <span className="eyebrow on-dark">SLA and guarantees</span>
              <h2 className="display-md">Written commitments. Not promises.</h2>
            </div>
            <p>
              Everything below is contractual. If we miss, you get service
              credits automatically. No arguments, no paperwork.
            </p>
          </div>
          <div className="sla-grid">
            {ITEMS.map((i) => (
              <div className="sla-item" key={i.label} data-reveal>
                <div className="sla-value">
                  {/* "<2" / "<4" keep their prefix through the count — the
                      parser in useCountUp splits it off deliberately. */}
                  <span data-count={i.value}>{i.value}</span>
                  <span className="u">{i.unit}</span>
                </div>
                <div className="sla-label">{i.label}</div>
                <div className="sla-desc">{i.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

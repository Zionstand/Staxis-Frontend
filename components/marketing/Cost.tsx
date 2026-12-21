type CostCard = {
  tag: string;
  title: string;
  total: string;
  per: string;
  items: [string, string][];
  note: string;
  recommended?: boolean;
};

const CARDS: CostCard[] = [
  {
    tag: "Option A",
    title: "Doing nothing",
    total: "₦4.2m",
    per: "/year avg",
    items: [
      ["Downtime and lost revenue", "~₦1.8m"],
      ["Data loss and re-work", "~₦900k"],
      ["Security incidents (avg)", "~₦1.2m"],
      ["Wasted software licenses", "~₦300k"],
    ],
    note: "Based on average incident cost data across our SME client base pre-onboarding.",
  },
  {
    tag: "Option B",
    title: "Hire internally",
    total: "₦5.8m",
    per: "/year avg",
    items: [
      ["Salary (mid-level IT lead)", "~₦4.2m"],
      ["Tools and licenses", "~₦900k"],
      ["Training and certifications", "~₦450k"],
      ["Recruitment and turnover", "~₦250k"],
    ],
    note: "Coverage: one person, one skillset, business hours only, vulnerable to leave and turnover.",
  },
  {
    tag: "Option C",
    title: "STAXIS managed plans",
    // Business IT Professional + Digital Systems Advanced, less the 7.5%
    // two-plan discount checkout applies: ₦217,375 x 12.
    total: "₦2.61m",
    per: "/year",
    items: [
      ["Business IT (Professional)", "₦135k / mo"],
      ["Digital Systems (Advanced)", "₦100k / mo"],
      ["Both, less 7.5% for two plans", "₦217k / mo"],
      ["Multi-engineer team, SLA-backed", "Included"],
    ],
    note: "Coverage: senior team, two disciplines, 8am to 6pm response with escalation, no turnover risk. Save ~₦3.2m vs internal hire.",
    recommended: true,
  },
];

export function Cost() {
  return (
    <section className="cost" id="cost">
      <div className="mk-container">
        <div className="cost-header" data-reveal>
          <span className="eyebrow">The honest comparison</span>
          <h2 className="display-lg">What you&apos;re really choosing between.</h2>
          <p className="body-lg">
            Your real alternative isn&apos;t another MSP. It&apos;s hiring
            internally, or continuing to do nothing until something breaks. Here
            is the math.
          </p>
        </div>

        <div className="cost-grid">
          {CARDS.map((card) => (
            // The three cards enter the viewport together, so the reveal
            // batches them and staggers in source order: doing nothing → hire
            // internally → STAXIS. That ordering is the argument this section
            // makes, and the stagger is what stops all three landing at once
            // and flattening it into a wall of numbers.
            <div
              key={card.tag}
              data-reveal
              className={`cost-card${card.recommended ? " staxis" : ""}`}
            >
              {card.recommended && <span className="cost-badge">Recommended</span>}
              <div className="cost-tag">{card.tag}</div>
              <h3>{card.title}</h3>
              <div className="cost-total">
                {card.total}
                <span className="per">{card.per}</span>
              </div>
              <ul className="cost-list">
                {card.items.map(([label, value]) => (
                  <li className="cost-item" key={label}>
                    <span>{label}</span>
                    <span>{value}</span>
                  </li>
                ))}
              </ul>
              <p className="cost-note">{card.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

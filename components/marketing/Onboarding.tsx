type Step = { num: string; title: string; desc: string; time: string };

const STEPS: Step[] = [
  {
    num: "01",
    title: "Discovery call",
    desc: "30 minutes. We map what you have, what's broken, and what \"good\" looks like for your business.",
    time: "Day 0 · Hour 1",
  },
  {
    num: "02",
    title: "Free audit and quote",
    desc: "Written audit of your current state. Fixed-price proposal. No obligation to move forward.",
    time: "Day 0 · Same-day",
  },
  {
    num: "03",
    title: "Handover and hardening",
    desc: "You sign, we take over. Access, MFA, backups, monitoring, patching. All configured and verified.",
    time: "Day 1 · 24 hours",
  },
  {
    num: "04",
    title: "Fully managed",
    desc: "Named engineers, monthly reports, quarterly reviews. You focus on your business. We focus on yours.",
    time: "Day 2 · Onward",
  },
];

export function Onboarding() {
  return (
    <section className="onboarding">
      <div className="mk-container">
        <div className="ob-header" data-reveal>
          <span className="eyebrow">Onboarding</span>
          <h2 className="display-lg">
            From <span className="italic-hl">first call</span> to fully protected
            in 48 hours.
          </h2>
        </div>
        <div className="ob-steps">
          {STEPS.map((s) => (
            <div className="ob-step" key={s.num} data-reveal>
              <div className="ob-step-num">{s.num}</div>
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
              <div className="ob-time">{s.time}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

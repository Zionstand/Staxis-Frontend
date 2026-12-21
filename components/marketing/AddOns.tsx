import { WHATSAPP_LINK } from "@/constants";

type AddOn = { num: string; name: string; desc: string; price: string };

const ADDONS: AddOn[] = [
  // { num: "A01", name: "Extra helpdesk incident", desc: "Beyond your plan's monthly quota. Same SLA as included incidents.", price: "₦8,000 / incident" },
  {
    num: "A02",
    name: "Additional user seat",
    desc: "Add users beyond your plan's included seat count.",
    price: "₦5,000 / user / month",
  },
  {
    num: "A03",
    name: "Extra onsite visit (Lagos)",
    desc: "Beyond your plan's quarterly or monthly onsite quota.",
    price: "₦25,000 / visit",
  },
  {
    num: "A04",
    name: "After-hours priority support",
    desc: "Weekends and 6pm to 8am response coverage.",
    price: "₦40,000 / month",
  },
  {
    num: "A05",
    name: "Extra analytics report page",
    desc: "Add pages beyond your Data plan's included report pages.",
    price: "₦25,000 / page / month",
  },
  {
    num: "A06",
    name: "Additional managed AI workflow",
    desc: "Beyond your AI Ops plan's included workflow count.",
    price: "₦15,000 / workflow / month",
  },
  {
    num: "A07",
    name: "Named dedicated engineer",
    desc: "A senior engineer assigned to your account with priority queue.",
    price: "₦120,000 / month",
  },
  {
    num: "A08",
    name: "NDPR / PCI compliance reporting",
    desc: "Formal monthly compliance reports for audit and regulator.",
    price: "₦45,000 / month",
  },
  {
    num: "A09",
    name: "Dedicated Slack / WhatsApp channel",
    desc: "Private escalation channel with our engineers.",
    price: "₦25,000 / month",
  },
  {
    num: "A10",
    name: "Quarterly board-level review",
    desc: "Written board pack plus 90-minute leadership session with our vCIO.",
    price: "₦75,000 / quarter",
  },
];

// Add-ons are arranged by the team, not bought at checkout, so the button opens
// WhatsApp with the chosen one already named.
const askLink = (a: AddOn) =>
  `${WHATSAPP_LINK}?text=${encodeURIComponent(
    `Hi STAXIS team, I'm interested in the "${a.name}" add-on (${a.price}). Could you tell me how to add it?`,
  )}`;

export function AddOns() {
  return (
    <section className="addons">
      <div className="mk-container">
        <div className="addons-header" data-reveal>
          <span className="eyebrow on-dark">Attach to any plan</span>
          <h2 className="display-lg">Add-on services.</h2>
          <p>
            Extend any managed subscription. Priced per unit, billed monthly,
            cancellable anytime.
          </p>
        </div>

        <div className="addons-table">
          {ADDONS.map((a) => (
            <div className="addons-row" key={a.num} data-reveal>
              <span className="addon-num">{a.num}</span>
              <span className="addon-name">{a.name}</span>
              <span className="addon-desc">{a.desc}</span>
              <span className="addon-price">{a.price}</span>
              <a
                className="addon-btn"
                href={askLink(a)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ask about ${a.name} on WhatsApp`}
              >
                Ask about this
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

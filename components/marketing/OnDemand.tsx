import Link from "next/link";
import { ServiceCategory } from "@/lib/ondemand";

/**
 * Landing-page teaser for the on-demand catalog. Fed from the same
 * `/services/catalogue` rows as /on-demand and the dashboard storefront — there
 * is no second price list. Do not reintroduce a hardcoded CARDS array here: the
 * homepage and the catalog page silently disagreeing on price is exactly the
 * bug this replaced.
 */

/** Compact naira for the card grid — ₦150k, ₦1.2m — matching the tight design. */
function compactNaira(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `₦${m % 1 === 0 ? m : m.toFixed(1)}m`;
  }
  if (n >= 1_000) {
    const k = n / 1_000;
    return `₦${k % 1 === 0 ? k : k.toFixed(1)}k`;
  }
  return `₦${n}`;
}

export function OnDemand({ catalogue }: { catalogue: ServiceCategory[] }) {
  // Highest-value fixed-price work first — the teaser is a shop window, and the
  // grid holds 12. Hourly services have no headline price, so they're excluded.
  const cards = catalogue
    .flatMap((cat) => cat.tasks.map((task) => ({ task, cat })))
    .filter(
      ({ task }) => task.pricingType === "FIXED" && (task.fixedPrice ?? 0) > 0,
    )
    .sort((a, b) => (b.task.fixedPrice ?? 0) - (a.task.fixedPrice ?? 0))
    .slice(0, 12);

  // Nothing to show is better than a stale hardcoded grid.
  if (cards.length === 0) return null;

  return (
    <section className="ondemand" id="ondemand">
      <div className="mk-container">
        <div className="ondemand-header" data-reveal>
          <div>
            <span className="eyebrow">On-demand catalog</span>
            <h2 className="display-lg">
              One-off projects. <span className="italic-hl">Fixed price.</span> No
              retainer required.
            </h2>
          </div>
          <p className="body-lg">
            You know what you need. We scope, deliver, document, and hand over.
            Optional retainer if you want us to keep running it.
          </p>
        </div>

        <div className="ondemand-grid">
          {cards.map(({ task, cat }) => (
            <Link
              className="od-card"
              key={task.id}
              data-reveal
              href={`/on-demand/checkout?task=${task.id}`}
              prefetch={false}
            >
              <div className="od-num">{cat.name}</div>
              <h3>{task.name}</h3>
              {task.description && <p>{task.description}</p>}
              <div className="od-foot">
                <div className="od-price">
                  <span className="from">From</span>
                  {compactNaira(task.fixedPrice ?? 0)}
                </div>
                <span className="od-link">Buy</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

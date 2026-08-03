"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ServiceCategory, formatNaira } from "@/lib/ondemand";

/**
 * The public rate card. Everything here comes from the same catalogue the
 * dashboard storefront and the admin manager use — there is no second price
 * list. A visitor can buy a fixed-price service outright; hourly work routes to
 * the quote form.
 */
export function OnDemandCatalog({
  catalogue,
}: {
  catalogue: ServiceCategory[];
}) {
  const [active, setActive] = useState("all");

  // Flatten to cards, keeping the owning category so the tabs can filter.
  const services = useMemo(
    () =>
      catalogue.flatMap((cat) =>
        cat.tasks.map((task) => ({ task, cat })),
      ),
    [catalogue],
  );

  const shown =
    active === "all" ? services : services.filter((s) => s.cat.id === active);

  if (services.length === 0) {
    return (
      <section className="services" id="services">
        <div className="mk-container">
          <p className="svc-empty">
            The catalog is being updated. Book a scoping call and we&apos;ll
            price your project directly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="categories" id="services">
        <div className="mk-container">
          <div className="cat-tabs" role="tablist" data-reveal>
            <button
              className={`cat-tab${active === "all" ? " active" : ""}`}
              role="tab"
              aria-selected={active === "all"}
              onClick={() => setActive("all")}
            >
              All services <span className="count">{services.length}</span>
            </button>
            {catalogue.map((c) => (
              <button
                key={c.id}
                className={`cat-tab${c.id === active ? " active" : ""}`}
                role="tab"
                aria-selected={c.id === active}
                onClick={() => setActive(c.id)}
              >
                {c.name} <span className="count">{c.tasks.length}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="services">
        <div className="mk-container">
          {/* data-reveal sits on the grid, not the cards: switching category
              tabs mounts a fresh set of .svc-card elements, which the CSS start
              state would hide with no ScrollTrigger left to reveal them. */}
          <div className="svc-grid" data-reveal>
            {shown.map(({ task, cat }) => {
              const buyable =
                task.pricingType === "FIXED" && (task.fixedPrice ?? 0) > 0;
              // Fixed-price work goes straight to checkout; hourly needs scoping first.
              const href = buyable
                ? `/on-demand/checkout?task=${task.id}`
                : `/on-demand/checkout?quote=${task.id}`;

              return (
                <Link
                  key={task.id}
                  href={href}
                  className="svc-card"
                  prefetch={false}
                >
                  <div className="svc-header">
                    <span className="svc-code">{cat.name}</span>
                    <span className="svc-cat">
                      {buyable ? "Fixed price" : "Hourly"}
                    </span>
                  </div>
                  <h3>{task.name}</h3>
                  {task.description && <p>{task.description}</p>}
                  {task.meta && task.meta.length > 0 && (
                    <div className="svc-meta">
                      {task.meta.map((m) => (
                        <span key={m}>{m}</span>
                      ))}
                    </div>
                  )}
                  <div className="svc-foot">
                    <div className="svc-price">
                      {buyable ? (
                        <>
                          <span className="from">From</span>
                          {formatNaira(task.fixedPrice)}
                        </>
                      ) : (
                        <>
                          <span className="from">Hourly</span>
                          {formatNaira(cat.hourlyRate)}
                        </>
                      )}
                    </div>
                    <span className="svc-link">
                      {buyable ? "Buy now" : "Get a quote"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

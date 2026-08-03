import Link from "next/link";
import { ArrowIcon } from "./ArrowIcon";

export function Cta() {
  return (
    <section className="cta" id="audit">
      <div className="mk-container cta-inner" data-reveal>
        <span className="eyebrow on-dark">Ready when you are</span>
        <h2 className="display-lg" style={{ marginTop: "20px" }}>
          Your infrastructure. <span>Fully managed.</span>
        </h2>
        <p>
          Join 100+ businesses that stopped thinking about their IT because
          STAXIS started thinking about it for them. Book the free audit. Zero
          obligation. 30 minutes.
        </p>
        <div className="cta-ctas">
          <Link href="/audit" className="btn btn-primary">
            Book free audit
            <ArrowIcon />
          </Link>
          <a href="#pricing" className="btn btn-ghost on-dark">
            See all pricing
          </a>
        </div>
      </div>
    </section>
  );
}

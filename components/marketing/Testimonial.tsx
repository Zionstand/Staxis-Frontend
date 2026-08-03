export function Testimonial() {
  return (
    <section className="testimonial">
      <div className="mk-container testimonial-inner">
        <div className="testimonial-visual" data-reveal>
          <div className="play-btn">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path fill="currentColor" d="M6 4l10 6-10 6z" />
            </svg>
          </div>
          <span className="duration">2:14</span>
        </div>
        <div className="testimonial-quote" data-reveal>
          <span className="eyebrow on-dark">
            Client story · Financial services
          </span>
          <blockquote>
            We were losing two working days a month to email and business IT
            chaos. STAXIS took it over in a weekend. Six months in, our team
            stopped noticing IT existed.{" "}
            <span className="italic-hl">That&apos;s exactly what we wanted.</span>
          </blockquote>
          <div className="attr">
            <div className="attr-avatar">OI</div>
            <div>
              <div className="attr-name">Obitoye Israel</div>
              <div className="attr-title">CEO · Leadage Africa</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

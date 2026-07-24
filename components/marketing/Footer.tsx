import Image from "next/image";
import Link from "next/link";

const COLUMNS = [
  {
    heading: "Solutions",
    links: [
      { label: "Business IT Management", href: "/solutions/business-it" },
      { label: "Digital Systems Management", href: "/solutions/digital-systems" },
      { label: "Data and Analytics", href: "/solutions/data-analytics" },
      { label: "AI Operations", href: "/solutions/ai-operations" },
    ],
  },
  {
    heading: "On-demand",
    links: [
      { label: "M365 setup", href: "/on-demand" },
      { label: "Email migration", href: "/on-demand" },
      { label: "Security audit", href: "/on-demand" },
      { label: "Analytics build", href: "/on-demand" },
      { label: "AI workshop", href: "/on-demand" },
      { label: "Full catalog →", href: "/on-demand" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Zionstand", href: "/about" },
      { label: "Case studies", href: "/case-studies" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "SLA agreement", href: "/sla" },
      { label: "NDPR compliance", href: "/ndpr" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="mk-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="brand" style={{ color: "var(--bone)" }}>
              <Image
                src="/assets/images/small-logo.png"
                alt="STAXIS"
                width={32}
                height={32}
                className="brand-mark"
              />
              STAXIS <small style={{ color: "var(--text-mute)" }}>by ZDT</small>
            </div>
            <p>
              STAXIS is Zionstand Digital Technologies&apos; managed IT
              infrastructure and digital operations service. Built for Nigerian
              businesses that need enterprise-grade technology without building
              an in-house team.
            </p>
            <p
              className="mono"
              style={{ color: "var(--text-mute)", fontSize: "11px" }}
            >
              staxis@zionstand.com
              <br />
              Lagos, Nigeria
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.heading} className="footer-col">
              <h6>{col.heading}</h6>
              <ul>
                {col.links.map((link) => (
                  <li key={`${col.heading}-${link.label}`}>
                    {link.href.startsWith("#") ? (
                      <a href={link.href}>{link.label}</a>
                    ) : (
                      // prefetch off: some footer targets (the /solutions/*
                      // pages) aren't built yet and would 404 the prefetch.
                      // Footer links don't benefit much from prefetch anyway.
                      <Link href={link.href} prefetch={false}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Zionstand Digital Technologies. All
            rights reserved. STAXIS is a subsidiary of Zion Stand.
          </span>
          <span>
            NOC status:{" "}
            <span style={{ color: "#7ADB8F" }}>● All systems nominal</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

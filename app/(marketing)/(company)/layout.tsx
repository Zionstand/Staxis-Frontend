import "./company.css";

// /about and /contact — plain content pages built in the STAXIS marketing
// style (no design-reference mockup). They sit inside (marketing) so they
// inherit the Nav / PromoBar / Footer shell and the `.staxis-marketing`
// scope + fonts; this layout only pulls in the scoped company.css.
export default function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

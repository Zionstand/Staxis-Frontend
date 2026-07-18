// On-demand section CSS, scoped under `.ondemand-page` so it can't touch the
// landing or solution pages even though it loads globally.
import "./ondemand.css";

export default function OnDemandLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

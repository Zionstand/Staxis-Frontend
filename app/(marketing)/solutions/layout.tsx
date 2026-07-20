// Loads the solution-page stylesheet for every /solutions/* route. The rules
// are all scoped under `.solution-page` so importing them here (which makes
// them global) still can't touch the landing page.
import "./solution.css";

export default function SolutionsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

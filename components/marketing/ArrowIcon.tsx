// Kept as the reference's inline SVG rather than swapped for a Tabler/Lucide
// equivalent — at 14px the stroke weight and arrowhead angle don't match any
// library icon exactly, and the brief only allows a swap when it's visually
// identical. Sized by `.btn svg { width:14px; height:14px }`.
export function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4 10h12m0 0-4-4m4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

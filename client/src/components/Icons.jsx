// Custom ShareCircle BrandMark: two overlapping circles representing a community sharing loop.
export function BrandMark({ className = '', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <circle cx="9.25" cy="12" r="5.5" />
      <circle cx="14.75" cy="12" r="5.5" />
    </svg>
  );
}

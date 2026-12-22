export default function YarnIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Pelote */}
      <circle cx="21" cy="28" r="14" />
      <path d="M8 25c8 4 18 4 26-2" />
      <path d="M9 32c8 4 17 4 25-3" />
      <path d="M13 17c6 3 13 3 20 0" />
      <path d="M16 41c-2-6 2-16 9-24" />
      <path d="M27 41c-4-5-4-15 2-23" />
      {/* Crochet */}
      <path d="M13 45L41 7" />
      <path d="M41 7c1.5-2.2 4-1.6 3.4 0.8" />
    </svg>
  );
}
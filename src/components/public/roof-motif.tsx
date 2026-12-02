/**
 * A quiet reference to the curved roof of a rumah gadang, drawn as a line
 * motif rather than a literal illustration. Used at low opacity behind the
 * hero so it reads as texture, not decoration.
 */
export function RoofMotif({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 760 260"
      fill="none"
      className={className}
    >
      <g
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      >
        <path d="M0 238h760" opacity="0.45" />

        <g opacity="0.9">
          <path d="M58 232c42-22 72-82 112-142 40 60 70 120 112 142" />
          <path d="M82 232c35-22 59-72 88-122 29 50 53 100 88 122" />
          <path d="M170 90V66" />
          <path d="M156 78c8-10 18-10 28 0" />
          <path d="M92 232v-26M258 232v-26" opacity="0.6" />
        </g>

        <g opacity="0.7">
          <path d="M286 232c38-20 64-74 100-128 36 54 62 108 100 128" />
          <path d="M306 232c32-20 53-65 80-110 27 45 48 90 80 110" />
          <path d="M386 104V80" />
          <path d="M373 92c8-10 18-10 26 0" />
        </g>

        <g opacity="0.9">
          <path d="M536 232c46-24 80-88 124-154 44 66 78 130 124 154" />
          <path d="M562 232c39-24 66-78 98-132 32 54 59 108 98 132" />
          <path d="M660 78V52" />
          <path d="M645 66c9-11 20-11 30 0" />
          <path d="M572 232v-28M776 232v-28" opacity="0.6" />
        </g>
      </g>
    </svg>
  );
}

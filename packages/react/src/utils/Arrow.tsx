import '../styles/arrow.css';

/** Arrow to the previous or the next item. From right to left, it turns around by itself. */
export function Arrow({ to }: { to: 'previous' | 'next' }) {
  return (
    <span aria-hidden="true" className="azio-arrow">
      <svg
        width="32"
        height="16"
        viewBox="0 0 32 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* One arrow in each half: `arrow.css` shows the half at the start of the text. */}
        <path d={to === 'previous' ? 'M10 4L6 8l4 4M22 4l4 4-4 4' : 'M6 4l4 4-4 4M26 4l-4 4 4 4'} />
      </svg>
    </span>
  );
}

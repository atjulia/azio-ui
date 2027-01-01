/**
 * The name, drawn with what the components are made of: pills and circles. The symbol is as tall as the
 * capitals. The circles have the color of the brand. Also in `docs/images`, for outside of the site.
 */
export function Logo() {
  return (
    <svg aria-hidden="true" viewBox="0 -5.5 293 56" className="logo">
      <path d="M7.7 42.3 25.85 2.7" strokeWidth="15.4" />
      <path d="M81.75 45.25 100.5-.25l18.75 45.5M89.5 31.5h22M134.25 14.75h20l-20 30.5h20.5M171.75 14.75v30.5" />
      <circle cx="204" cy="30" r="15.25" />
      <g className="logo__brand">
        <circle cx="41.25" cy="36.25" r="13.75" />
        <circle cx="171.75" cy=".5" r="5.9" />
      </g>
      <path className="logo__ui" d="M237.25-.25v29.5a16 16 0 0 0 32 0v-29.5M287.75-.25v45.5" />
    </svg>
  );
}

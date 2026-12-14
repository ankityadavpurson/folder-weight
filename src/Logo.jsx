/**
 * The app's logo: Xedonium's HardDrive icon with a weight on it. It follows the text colour, and "KG" is cut out so
 * the background shows through. build/icon.svg is the same drawing for the Windows icon.
 */
export default function Logo({ className }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="square"
      strokeMiterlimit="10"
    >
      <path d="M22 18H2" />
      <path d="M5.4 14.6h13.2L22 18v4.4H2V18z" />
      <path d="M5.4 20.2h.01M8.6 20.2h.01" strokeWidth="1.5" />
      <circle cx="12" cy="2.9" r="1.75" strokeWidth="1.5" />
      <mask id="logo-kg" maskUnits="userSpaceOnUse" width="24" height="24">
        <path fill="#fff" stroke="none" d="M0 0h24v24H0z" />
        <path
          stroke="#000"
          strokeWidth="1.15"
          strokeLinecap="butt"
          d="M8.6 6.4v4.4M11.2 6.4L8.9 8.6l2.4 2.2M15.6 7.3c-.4-.5-.9-.75-1.5-.75-1.1 0-1.8.85-1.8 2.05s.7 2.05 1.8 2.05c.6 0 1.1-.2 1.5-.55V8.7h-1.4"
        />
      </mask>
      <path
        mask="url(#logo-kg)"
        fill="currentColor"
        stroke="none"
        d="M7.9 4.4h8.2a1 1 0 0 1 1 .8l1.5 7.5H5.4l1.5-7.5a1 1 0 0 1 1-.8z"
      />
    </svg>
  );
}

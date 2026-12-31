export function HardokiIcon({ size = 34 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="mark-icon"
    >
      <defs>
        <radialGradient id="hk-nav-bg" cx="50%" cy="35%" r="72%">
          <stop offset="0%" stopColor="#2c1d4a" />
          <stop offset="60%" stopColor="#140d28" />
          <stop offset="100%" stopColor="#08071c" />
        </radialGradient>
        <linearGradient
          id="hk-nav-gold"
          x1="16"
          y1="12"
          x2="48"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff6d8" />
          <stop offset="48%" stopColor="#f8d49f" />
          <stop offset="100%" stopColor="#c48a52" />
        </linearGradient>
        <radialGradient id="hk-nav-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe7ba" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffe7ba" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="url(#hk-nav-bg)"
        stroke="#f8d49f"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <circle cx="32" cy="32" r="20" fill="url(#hk-nav-glow)" />
      <path
        d="M14 44.5C18.5 50 25 53 32 53C39 53 45.5 50 50 44.5"
        stroke="#f8d49f"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M18.5 16.5V47.5"
        stroke="url(#hk-nav-gold)"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M45.5 16.5V47.5"
        stroke="url(#hk-nav-gold)"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M18.5 32H25.2M38.8 32H45.5"
        stroke="url(#hk-nav-gold)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M32 21.5L34.3 29.7L42.5 32L34.3 34.3L32 42.5L29.7 34.3L21.5 32L29.7 29.7L32 21.5Z"
        fill="url(#hk-nav-gold)"
      />
      <circle cx="32" cy="14" r="1.5" fill="#fff6d8" />
      <circle cx="25.5" cy="17.5" r="1" fill="#f8d49f" fillOpacity="0.7" />
      <circle cx="38.5" cy="17.5" r="1" fill="#f8d49f" fillOpacity="0.7" />
    </svg>
  );
}

export function BrandLogo({
  size = 38,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="nsct studio logo"
    >
      {/* Soft nude blush outer pill/crest */}
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="16"
        fill="#F6E6E0"
        stroke="#DFC5B8"
        strokeWidth="1.5"
      />
      {/* Delicate cocoa inner arch */}
      <path
        d="M11 35V20C11 12.8203 16.8203 7 24 7C31.1797 7 37 12.8203 37 20V35"
        stroke="#C28273"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Geometric-serif N monogram in warm espresso */}
      <path
        d="M16.5 33V16.5L31.5 33V16.5"
        stroke="#3B2820"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Serif caps */}
      <path
        d="M14.5 33H18.5M29.5 16.5H33.5"
        stroke="#3B2820"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Subtle open-book / ribbon notch */}
      <path
        d="M17 37.5C19.5 36.2 21.8 36.2 24 37.5C26.2 36.2 28.5 36.2 31 37.5"
        stroke="#7A4E3A"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 56" aria-hidden="true">
      <defs>
        <linearGradient id="nlg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4d6d" />
          <stop offset="1" stopColor="#9f1239" />
        </linearGradient>
      </defs>
      <path d="M24 2 4 9v17c0 15 9 25 20 28 11-3 20-13 20-28V9L24 2Z" fill="url(#nlg)" />
      <path d="M16 40V17h4.2l11.6 15V17H36v23h-4.2L20.2 25v15H16Z" fill="#fff" />
    </svg>
  )
}
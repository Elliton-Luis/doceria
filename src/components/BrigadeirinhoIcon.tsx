interface BrigadeirinhoIconProps {
  className?: string
}

export function BrigadeirinhoIcon({ className = 'w-10 h-10' }: BrigadeirinhoIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Forminha pastel (pleated cup) */}
      <path
        d="M14 39L19 55C19.6 56.8 21.3 58 23.2 58H40.8C42.7 58 44.4 56.8 45 55L50 39H14Z"
        fill="#F9DDE4"
        stroke="#E4B5C2"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M24 40L26 57" stroke="#EBC3CE" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M32 40V57" stroke="#EBC3CE" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M40 40L38 57" stroke="#EBC3CE" strokeWidth="1.8" strokeLinecap="round" />

      {/* Corpo do brigadeiro (chocolate pastel suave) */}
      <circle cx="32" cy="28" r="18" fill="#8A6258" />
      {/* Brilho suave no topo */}
      <ellipse cx="26" cy="20" rx="5" ry="2.6" transform="rotate(-22 26 20)" fill="#9E766C" />

      {/* Granulados minimalistas */}
      <rect
        x="21"
        y="14"
        width="5"
        height="2.2"
        rx="1.1"
        transform="rotate(-20 21 14)"
        fill="#5C3D36"
      />
      <rect
        x="34"
        y="12"
        width="5"
        height="2.2"
        rx="1.1"
        transform="rotate(18 34 12)"
        fill="#5C3D36"
      />
      <rect
        x="42"
        y="20"
        width="4.5"
        height="2.2"
        rx="1.1"
        transform="rotate(42 42 20)"
        fill="#5C3D36"
      />
      <rect
        x="17"
        y="23"
        width="4.5"
        height="2.2"
        rx="1.1"
        transform="rotate(-48 17 23)"
        fill="#5C3D36"
      />

      {/* Olhinhos simpáticos */}
      <circle cx="26" cy="28.5" r="2.2" fill="#2F1F1B" />
      <circle cx="38" cy="28.5" r="2.2" fill="#2F1F1B" />
      <circle cx="26.7" cy="27.8" r="0.7" fill="#FFFFFF" />
      <circle cx="38.7" cy="27.8" r="0.7" fill="#FFFFFF" />

      {/* Bochechinhas rosadas */}
      <ellipse cx="21.5" cy="31.5" rx="2.4" ry="1.4" fill="#E598A8" opacity="0.75" />
      <ellipse cx="42.5" cy="31.5" rx="2.4" ry="1.4" fill="#E598A8" opacity="0.75" />

      {/* Sorrisinho */}
      <path
        d="M28.5 32.5C29.7 34.4 34.3 34.4 35.5 32.5"
        stroke="#2F1F1B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

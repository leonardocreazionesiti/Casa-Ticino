export default function Logo({ dimensione = 28 }: { dimensione?: number }) {
  return (
    <svg width={dimensione} height={dimensione} viewBox="0 0 64 64" aria-hidden="true">
      {/* Casa stilizzata */}
      <path d="M32 8 L58 30 V56 H6 V30 Z" fill="#D52B1E" />
      <path d="M32 8 L58 30 L52 30 L32 14 L12 30 L6 30 Z" fill="#9c1f15" />
      {/* Croce svizzera incorporata nella casa */}
      <rect x="26" y="34" width="12" height="20" fill="#ffffff" />
      <rect x="18" y="41" width="28" height="7" fill="#ffffff" />
    </svg>
  );
}

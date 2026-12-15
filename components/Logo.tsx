export default function Logo({ dimensione = 28 }: { dimensione?: number }) {
  return (
    <svg width={dimensione} height={dimensione} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1c4b82" />
      <path d="M8 40 L26 24 L34 31 L46 18 L58 40 Z" fill="#2f6bb3" />
      <path d="M12 47 L32 29 L52 47 L47 47 L32 34 L17 47 Z" fill="#ffffff" />
      <path d="M17 47 L32 34 L47 47 L47 54 L17 54 Z" fill="#ffffff" />
      <rect x="28" y="42" width="8" height="12" fill="#1c4b82" />
    </svg>
  );
}

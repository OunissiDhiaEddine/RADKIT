/** RADKIT mark: rounded clinical tile with a centring cross. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0E6E8C" />
      <circle cx="32" cy="32" r="15" fill="none" stroke="#fff" strokeWidth="4" />
      <path d="M32 8v14M32 42v14M8 32h14M42 32h14" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="4" fill="#7FD6EA" />
    </svg>
  );
}

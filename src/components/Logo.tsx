/** RADKIT mark: the radiation trefoil inside the scan frame of the body picker. Same drawing as public/radkit-icon.svg. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0E6E8C" />
      <path
        d="M8.5 17.5v-3a6 6 0 0 1 6-6h3M46.5 8.5h3a6 6 0 0 1 6 6v3M55.5 46.5v3a6 6 0 0 1-6 6h-3M17.5 55.5h-3a6 6 0 0 1-6-6v-3"
        fill="none"
        stroke="#7FD6EA"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M36.3 39.45L41.2 47.93A18.4 18.4 0 0 1 22.8 47.93L27.7 39.45A8.6 8.6 0 0 0 36.3 39.45ZM23.4 32L13.6 32A18.4 18.4 0 0 1 22.8 16.07L27.7 24.55A8.6 8.6 0 0 0 23.4 32ZM36.3 24.55L41.2 16.07A18.4 18.4 0 0 1 50.4 32L40.6 32A8.6 8.6 0 0 0 36.3 24.55Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="4.6" fill="#7FD6EA" />
    </svg>
  );
}

/** SHIZUKA mark: a drop and two ripple rings. */
export default function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="logo-mark">
      <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
      <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="16" cy="16" r="3.2" fill="currentColor" />
    </svg>
  );
}

// The mark: three nodes joined into an "A". Cyan, green and violet are the colours of
// algorithms, mathematics and cryptography.
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 6 L6 26 M16 6 L26 26 M6 26 L26 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
      <circle cx="16" cy="6" r="4.6" fill="var(--cyan)" />
      <circle cx="6" cy="26" r="4.6" fill="var(--green)" />
      <circle cx="26" cy="26" r="4.6" fill="var(--violet)" />
    </svg>
  );
}

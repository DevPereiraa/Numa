/** The mark: an arch that is an "n" and, with its dot, a person. */
export const Mark = ({ size = 44 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
    <rect width="48" height="48" rx="19" fill="var(--solid)" />
    <circle cx="24" cy="12.5" r="4.6" fill="var(--logo-dot, var(--lilac))" />
    <path d="M14.5 36V30a9.5 9.5 0 0 1 19 0v6" fill="none" stroke="var(--on-solid)" strokeWidth="6" strokeLinecap="round" />
  </svg>
)
export const Logo = () => (
  <span className="logo"><Mark /><span className="logo__word">numa</span></span>
)

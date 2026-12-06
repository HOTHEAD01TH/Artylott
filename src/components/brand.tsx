import Link from "next/link";

/**
 * The mark: a Greek temple whose pediment holds an eye — the "geek god" of the
 * reading room. Built from seven shapes so it survives a 16px favicon.
 */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none">
      <path
        d="M3.6 13.9 16 4.4l12.4 9.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <rect x="5.4" y="13.9" width="21.2" height="2.5" fill="currentColor" />
      <rect x="7.9" y="17.6" width="2.7" height="8.6" fill="currentColor" />
      <rect x="14.65" y="17.6" width="2.7" height="8.6" fill="currentColor" />
      <rect x="21.4" y="17.6" width="2.7" height="8.6" fill="currentColor" />
      <rect x="6.4" y="27.5" width="19.2" height="2.4" fill="currentColor" />
      <circle cx="16" cy="10.9" r="1.9" fill="var(--stamp)" />
    </svg>
  );
}

export function Wordmark({
  href = "/",
  className = "",
  tone = "ink",
}: {
  href?: string;
  className?: string;
  tone?: "ink" | "paper";
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="Artylott, home"
    >
      <Mark
        className={`size-[24px] shrink-0 ${
          tone === "paper" ? "text-[#f5f0e5]" : "text-foreground"
        }`}
      />
      <span
        className={`font-serif text-[23px] font-extrabold uppercase leading-none tracking-[-0.03em] ${
          tone === "paper" ? "text-[#f5f0e5]" : "text-foreground"
        }`}
      >
        Artylott
      </span>
    </Link>
  );
}

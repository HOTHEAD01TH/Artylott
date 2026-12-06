import { Star } from "lucide-react";

/** The public repository. Kept in one place so both headers stay in sync. */
export const REPO_URL = "https://github.com/HOTHEAD01TH/Artylott";

export function GitHubIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className} fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A7.995 7.995 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

/**
 * Masthead call to action: the repo link, dressed as a two-part stamp — mark on
 * the left, star counter on the right. Sharp corners, mono numerals, no radius.
 * Below `lg` it folds down to the mark alone so the masthead never crowds.
 */
export function StarOnGitHub({
  size = "md",
  className = "",
}: {
  /** md = 36px (landing masthead), sm = 32px (desk header, matches its toolbar) */
  size?: "md" | "sm";
  className?: string;
}) {
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Star Artylott on GitHub"
      title="Star Artylott on GitHub"
      className={`group inline-flex items-stretch border border-ink/70 font-medium text-foreground transition-colors hover:border-foreground hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--stamp)] ${
        size === "sm" ? "h-8 text-[13.5px]" : "h-9 text-[14px]"
      } ${className}`}
    >
      <span className="inline-flex items-center gap-2 px-2 lg:px-3">
        <GitHubIcon className="size-[15px] shrink-0 text-ink-2 transition-colors group-hover:text-foreground" />
        <span className="hidden whitespace-nowrap lg:inline">Star on GitHub</span>
      </span>
      <span className="hidden items-center border-l border-ink/25 px-2 lg:flex">
        <Star
          aria-hidden="true"
          className="size-3.5 text-ink-3 transition-colors duration-200 group-hover:fill-[var(--stamp)] group-hover:text-[var(--stamp)]"
        />
      </span>
    </a>
  );
}

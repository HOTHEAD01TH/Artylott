import { RIGHTS } from "@/lib/art/rights";
import type { RightsState } from "@/lib/art/types";

const STYLES: Record<RightsState, string> = {
  pd: "text-[var(--verdigris)] bg-[var(--verdigris-soft)]",
  open: "text-[var(--verdigris)] bg-[var(--verdigris-soft)]",
  cond: "text-[var(--ochre)] bg-[#f0e6cc] dark:bg-[#332c17]",
  reserved: "text-[var(--stamp)] bg-[var(--stamp-soft)]",
  unknown: "text-[var(--ink-3)] bg-[var(--muted)]",
};

export function RightsStamp({
  state,
  title,
  size = "sm",
}: {
  state: RightsState;
  title?: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      title={title || RIGHTS[state].note}
      className={`inline-flex shrink-0 items-center gap-1 rounded-[2px] font-medium ${
        size === "sm" ? "px-1.5 py-[2px] text-[11.5px]" : "px-2 py-[3px] text-xs"
      } ${STYLES[state]}`}
    >
      <span aria-hidden="true" className="font-mono text-[10.5px] tracking-tight opacity-80">
        {RIGHTS[state].short}
      </span>
      <span>{RIGHTS[state].tag}</span>
    </span>
  );
}

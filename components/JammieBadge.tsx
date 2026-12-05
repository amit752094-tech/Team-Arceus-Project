"use client";

import { trackEvent } from "@/lib/analytics";
import { BADGE_LABEL, JAMMIE_WAITLIST_URL } from "@/lib/jammie-config";

export function JammieBadge({ source = "badge" }: { source?: string }) {
  return (
    <a
      href={JAMMIE_WAITLIST_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("waitlist_clicked", { source })}
      className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#FFFDF7] px-3.5 py-1.5 text-xs font-bold lowercase tracking-tight text-[#111111] shadow-[2px_2px_0px_#111111] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
    >
      <span
        aria-hidden="true"
        className="inline-block h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#F5B700]"
      />
      <span>{BADGE_LABEL}</span>
    </a>
  );
}

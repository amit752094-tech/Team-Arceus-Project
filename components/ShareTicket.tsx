"use client";

import { useState } from "react";
import { toBlob } from "html-to-image";
import { trackEvent } from "@/lib/analytics";
import { JAMMIE_WAITLIST_URL } from "@/lib/jammie-config";
import type { GeneratedIdea, TasteProfiles } from "@/lib/types";
import { JammieBadge } from "./JammieBadge";

interface ShareTicketProps {
  brandName: string;
  ideas: GeneratedIdea[];
  decisions: boolean[];
  profiles: TasteProfiles;
  onReset: () => void;
  onSoundTap: () => void;
}

function getProfileKey(approvedCount: number): keyof TasteProfiles {
  if (approvedCount >= 3) return "all_approved";
  if (approvedCount === 2) return "mostly_approved";
  if (approvedCount === 1) return "mostly_trashed";
  return "all_trashed";
}

export function ShareTicket({
  brandName,
  ideas,
  decisions,
  profiles,
  onReset,
  onSoundTap,
}: ShareTicketProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);

  const approvedCount = decisions.filter(Boolean).length;
  const profileKey = getProfileKey(approvedCount);
  const profile = profiles[profileKey];

  const firstApprovedIndex = decisions.findIndex(Boolean);
  const featuredIdea =
    firstApprovedIndex >= 0 ? ideas[firstApprovedIndex] : ideas[0];
  const featuredLabel =
    firstApprovedIndex >= 0
      ? "top approved idea"
      : "boldest idea you trashed";

  const getShareUrl = () => {
    if (typeof window === "undefined") return "https://jammie.ai";
    return window.location.origin + "/";
  };

  const handleShareCard = async () => {
    onSoundTap();
    trackEvent("share_tapped", {
      channel: "card_png",
      approved_count: approvedCount,
    });

    const node = document.getElementById("share-card");
    if (!node || isExporting) return;

    setIsExporting(true);
    setShareHint(null);

    try {
      const blob = await toBlob(node, {
        pixelRatio: 2,
        backgroundColor: "#FDF5E2",
        cacheBust: true,
      });

      if (!blob) {
        setShareHint("could not render ticket. try again.");
        return;
      }

      const file = new File([blob], "mini-jammie-ticket.png", {
        type: "image/png",
      });
      const url = getShareUrl();
      const text = `${brandName.toLowerCase()} got ${approvedCount}/3 on mini-jammie (${profile.label.toLowerCase()}) — try your brand:`;

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            text,
            url,
          });
          setShareHint("shared!");
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") {
            return;
          }
          // Fall through to PNG download
        }
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "mini-jammie-ticket.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      setShareHint("ticket png downloaded!");
    } catch {
      setShareHint("could not export ticket. try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleWhatsApp = () => {
    onSoundTap();
    trackEvent("share_tapped", {
      channel: "whatsapp",
      approved_count: approvedCount,
    });
    const url = getShareUrl();
    const message = `my brand ${brandName.toLowerCase()} scored ${approvedCount}/3 on mini-jammie — "${profile.label.toLowerCase()}". test yours in 20 sec: ${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleLinkedIn = () => {
    onSoundTap();
    trackEvent("share_tapped", {
      channel: "linkedin",
      approved_count: approvedCount,
    });
    const url = getShareUrl();
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 4:5 vertical retro breakfast order ticket */}
      <div
        id="share-card"
        className="mx-auto flex w-full max-w-[360px] aspect-[4/5] flex-col justify-between rounded-2xl border-2 border-[#111111] bg-[#FFFDF7] p-5 text-[#111111] shadow-[5px_5px_0px_#111111]"
      >
        {/* Top order ticket header */}
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2 border-b-2 border-dashed border-[#111111]/35 pb-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111]/60">
                breakfast order ticket
              </p>
              <h2 className="truncate text-xl font-extrabold lowercase tracking-tight text-[#111111]">
                {brandName.toLowerCase()}
              </h2>
            </div>
            <div className="shrink-0 rotate-2 rounded-lg border-2 border-[#111111] bg-[#F5B700] px-2.5 py-1 font-mono text-xs font-extrabold lowercase text-[#111111] shadow-[2px_2px_0px_#111111]">
              approved {approvedCount}/3
            </div>
          </div>

          {/* Founder taste profile badge + roast */}
          <div className="rounded-xl border-2 border-[#111111] bg-[#FDF5E2] p-3.5">
            <div className="mb-1.5 inline-block rounded-full border border-[#111111] bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-bold lowercase text-[#FFFDF7]">
              founder taste profile
            </div>
            <p className="text-base font-extrabold lowercase leading-snug text-[#111111]">
              {profile.label.toLowerCase()}
            </p>
            <p className="mt-1 text-xs leading-relaxed lowercase text-[#111111]/80">
              {profile.roast.toLowerCase()}
            </p>
          </div>
        </div>

        {/* Featured idea */}
        <div className="my-2 flex flex-col gap-1.5 rounded-xl border-2 border-[#111111] bg-[#FFFDF7] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D92534]">
              {featuredLabel}
            </span>
            <span className="rounded-full border border-[#111111] bg-[#FDF5E2] px-2 py-0.5 text-[10px] font-bold lowercase">
              {featuredIdea.type}
            </span>
          </div>
          <p className="text-sm font-extrabold lowercase leading-snug text-[#111111]">
            {featuredIdea.headline.toLowerCase()}
          </p>
          <p className="text-xs leading-relaxed lowercase text-[#111111]/80">
            {featuredIdea.angle.toLowerCase()}
          </p>
        </div>

        {/* Ticket footer */}
        <div className="flex items-center justify-between border-t-2 border-dashed border-[#111111]/35 pt-2.5 font-mono text-[11px] font-bold lowercase text-[#111111]/70">
          <span>mini-jammie • try your brand</span>
          <span>***</span>
        </div>
      </div>

      {/* Share row */}
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleShareCard}
            disabled={isExporting}
            className="flex h-11 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#F5B700] px-2 text-xs font-extrabold lowercase text-[#111111] shadow-[3px_3px_0px_#111111] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60"
          >
            {isExporting ? "saving..." : "share card"}
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex h-11 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFFDF7] px-2 text-xs font-extrabold lowercase text-[#111111] shadow-[3px_3px_0px_#111111] transition-transform hover:bg-[#FDF5E2] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            whatsapp
          </button>
          <button
            type="button"
            onClick={handleLinkedIn}
            className="flex h-11 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFFDF7] px-2 text-xs font-extrabold lowercase text-[#111111] shadow-[3px_3px_0px_#111111] transition-transform hover:bg-[#FDF5E2] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            linkedin
          </button>
        </div>

        {shareHint && (
          <p className="text-center font-mono text-xs font-semibold lowercase text-[#111111]/75">
            {shareHint}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            onSoundTap();
            onReset();
          }}
          className="h-10 w-full rounded-xl border-2 border-[#111111]/40 bg-transparent text-xs font-bold lowercase text-[#111111]/80 transition-colors hover:border-[#111111] hover:bg-[#FFFDF7] hover:text-[#111111]"
        >
          try another brand
        </button>
      </div>

      {/* State 4: Jammie badge & Waitlist CTA */}
      <div className="flex flex-col items-center gap-3 border-t-2 border-dashed border-[#111111]/25 pt-4">
        <JammieBadge source="result_badge" />
        <a
          href={JAMMIE_WAITLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            onSoundTap();
            trackEvent("waitlist_clicked", {
              source: "primary_cta",
              approved_count: approvedCount,
            });
          }}
          className="flex min-h-14 w-full items-center justify-center rounded-xl border-2 border-[#111111] bg-[#D92534] px-4 py-3 text-center text-sm font-extrabold lowercase leading-snug text-[#FFFDF7] shadow-[4px_4px_0px_#111111] transition-transform hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          want 3 fresh ideas every morning? join jammie&apos;s waitlist
        </a>
      </div>
    </div>
  );
}

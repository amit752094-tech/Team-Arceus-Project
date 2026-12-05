"use client";

import { useEffect, useState } from "react";
import { ShareTicket } from "@/components/ShareTicket";
import { SwipeCard } from "@/components/SwipeCard";
import { trackEvent, useLiveIdeaCounter } from "@/lib/analytics";
import { playPopSound } from "@/lib/sound";
import {
  SAMPLE_BRANDS,
  type GenerateResponse,
  type SampleBrand,
} from "@/lib/types";

type ToyStage = "input" | "swipe" | "result";

const MAX_BRAND_LENGTH = 40;
const MAX_PRODUCT_LENGTH = 140;

export default function Home() {
  const [stage, setStage] = useState<ToyStage>("input");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [brandName, setBrandName] = useState("");
  const [whatYouSell, setWhatYouSell] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [generated, setGenerated] = useState<GenerateResponse | null>(null);
  const [activeBrandName, setActiveBrandName] = useState("");
  const [cardIndex, setCardIndex] = useState(0);
  const [decisions, setDecisions] = useState<boolean[]>([]);

  const { count: liveToastCount, increment: incrementToastCount } =
    useLiveIdeaCounter();

  useEffect(() => {
    trackEvent("page_open", { path: "/" });
  }, []);

  const runGeneration = async (
    nextBrand: string,
    nextProduct: string,
    source: "form" | "sample_chip"
  ) => {
    const trimmedBrand = nextBrand.trim();
    const trimmedProduct = nextProduct.trim();

    if (!trimmedBrand || !trimmedProduct) {
      setErrorMessage("drop your brand name and what you sell first.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    playPopSound("tap", soundEnabled);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: trimmedBrand,
          whatYouSell: trimmedProduct,
        }),
      });

      const payload = (await response.json()) as
        | GenerateResponse
        | { error?: string };

      if (!response.ok || !("ideas" in payload)) {
        const msg =
          "error" in payload && payload.error
            ? payload.error
            : "toaster jammed for a second. try again.";
        setErrorMessage(msg);
        return;
      }

      setGenerated(payload);
      setActiveBrandName(trimmedBrand);
      setCardIndex(0);
      setDecisions([]);
      setStage("swipe");
      incrementToastCount(1);
      playPopSound("toast", soundEnabled);
      trackEvent("ideas_generated", { source });
    } catch {
      setErrorMessage("network hiccup. check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading) return;
    void runGeneration(brandName, whatYouSell, "form");
  };

  const handleSampleChip = (sample: SampleBrand) => {
    if (isLoading) return;
    setBrandName(sample.brandName);
    setWhatYouSell(sample.whatYouSell);
    void runGeneration(sample.brandName, sample.whatYouSell, "sample_chip");
  };

  const handleCardChoice = (approved: boolean) => {
    playPopSound(approved ? "approve" : "trash", soundEnabled);
    const nextDecisions = [...decisions, approved];
    setDecisions(nextDecisions);

    if (generated && cardIndex + 1 < generated.ideas.length) {
      setCardIndex((prev) => prev + 1);
    } else {
      setStage("result");
    }
  };

  const handleReset = () => {
    setStage("input");
    setGenerated(null);
    setDecisions([]);
    setCardIndex(0);
    setErrorMessage(null);
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-4 py-4">
      {/* Compact top bar */}
      <header className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-lg border-2 border-[#111111] bg-[#F5B700] px-2.5 py-1 text-sm font-extrabold lowercase tracking-tight text-[#111111] shadow-[2px_2px_0px_#111111]">
            mini-jammie
          </span>
          <span className="font-mono text-[11px] font-bold lowercase text-[#111111]/65">
            {liveToastCount} toasted
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            playPopSound("tap", next);
          }}
          aria-pressed={soundEnabled}
          className="rounded-full border-2 border-[#111111] bg-[#FFFDF7] px-3 py-1 font-mono text-[11px] font-bold lowercase text-[#111111] shadow-[2px_2px_0px_#111111] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
        >
          {soundEnabled ? "sound on" : "sound off"}
        </button>
      </header>

      {/* State 1: Tiny Input */}
      {stage === "input" && (
        <section className="flex flex-1 flex-col justify-between gap-5 pb-4">
          <div className="flex flex-col gap-4">
            <h1 className="text-[28px] font-extrabold leading-[1.12] lowercase tracking-tight text-[#111111]">
              approve or trash — 3 fresh ideas for your brand in 20 seconds.
            </h1>

            <form
              onSubmit={handleFormSubmit}
              className="flex flex-col gap-3.5 rounded-2xl border-2 border-[#111111] bg-[#FFFDF7] p-4 shadow-[4px_4px_0px_#111111]"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="brand-name"
                    className="text-xs font-extrabold lowercase text-[#111111]"
                  >
                    brand name
                  </label>
                  <span className="font-mono text-[10px] text-[#111111]/55">
                    {brandName.length}/{MAX_BRAND_LENGTH}
                  </span>
                </div>
                <input
                  id="brand-name"
                  type="text"
                  maxLength={MAX_BRAND_LENGTH}
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., kaveri botanicals"
                  disabled={isLoading}
                  className="h-11 w-full rounded-xl border-2 border-[#111111] bg-[#FDF5E2] px-3 text-sm font-semibold lowercase text-[#111111] placeholder:text-[#111111]/45 focus:bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#F5B700]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="what-you-sell"
                    className="text-xs font-extrabold lowercase text-[#111111]"
                  >
                    what you sell in one line
                  </label>
                  <span className="font-mono text-[10px] text-[#111111]/55">
                    {whatYouSell.length}/{MAX_PRODUCT_LENGTH}
                  </span>
                </div>
                <textarea
                  id="what-you-sell"
                  rows={2}
                  maxLength={MAX_PRODUCT_LENGTH}
                  value={whatYouSell}
                  onChange={(e) => setWhatYouSell(e.target.value)}
                  placeholder="cold-pressed hair oil for frizzy hair"
                  disabled={isLoading}
                  className="w-full resize-none rounded-xl border-2 border-[#111111] bg-[#FDF5E2] px-3 py-2.5 text-sm font-semibold lowercase text-[#111111] placeholder:text-[#111111]/45 focus:bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#F5B700]"
                />
              </div>

              {/* 3 one-tap sample chips */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]/60">
                  one-tap samples
                </span>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_BRANDS.map((sample) => (
                    <button
                      key={sample.chipLabel}
                      type="button"
                      disabled={isLoading}
                      onClick={() => handleSampleChip(sample)}
                      className="rounded-full border-2 border-[#111111] bg-[#FDF5E2] px-3 py-1 text-xs font-bold lowercase text-[#111111] shadow-[2px_2px_0px_#111111] transition-transform hover:bg-[#F5B700] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-50"
                    >
                      {sample.chipLabel}
                    </button>
                  ))}
                </div>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg border-2 border-[#111111] bg-[#D92534]/15 px-3 py-2 text-xs font-bold lowercase text-[#D92534]"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="mt-1 flex h-13 w-full items-center justify-center rounded-xl border-2 border-[#111111] bg-[#D92534] text-base font-extrabold lowercase text-[#FFFDF7] shadow-[4px_4px_0px_#111111] transition-transform hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-wait disabled:opacity-80"
              >
                {isLoading ? "toasting 3 ideas..." : "spread my ideas"}
              </button>
            </form>
          </div>

          <p className="text-center font-mono text-[11px] lowercase text-[#111111]/60">
            no login · no email gate · nothing saved
          </p>
        </section>
      )}

      {/* State 2: 3-Card Swipe / Tap */}
      {stage === "swipe" && generated && generated.ideas[cardIndex] && (
        <section className="flex flex-1 flex-col justify-center pb-6">
          <SwipeCard
            key={cardIndex}
            idea={generated.ideas[cardIndex]}
            index={cardIndex}
            total={generated.ideas.length}
            onChoice={handleCardChoice}
          />
        </section>
      )}

      {/* State 3 & 4: Result, Share Card, Jammie Badge & Waitlist CTA */}
      {stage === "result" && generated && (
        <section className="pb-8">
          <ShareTicket
            brandName={activeBrandName}
            ideas={generated.ideas}
            decisions={decisions}
            profiles={generated.profiles}
            onReset={handleReset}
            onSoundTap={() => playPopSound("tap", soundEnabled)}
          />
        </section>
      )}
    </main>
  );
}

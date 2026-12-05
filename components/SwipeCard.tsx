"use client";

import { useRef, useState } from "react";
import type { GeneratedIdea } from "@/lib/types";

interface SwipeCardProps {
  idea: GeneratedIdea;
  index: number;
  total: number;
  onChoice: (approved: boolean) => void;
}

const SWIPE_THRESHOLD = 75;

export function SwipeCard({ idea, index, total, onChoice }: SwipeCardProps) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lockedRef.current) return;
    startXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null || lockedRef.current) return;
    setDragX(e.clientX - startXRef.current);
  };

  const finishDrag = () => {
    if (!isDragging || lockedRef.current) return;
    setIsDragging(false);
    startXRef.current = null;

    if (dragX >= SWIPE_THRESHOLD) {
      lockedRef.current = true;
      setDragX(0);
      onChoice(true);
    } else if (dragX <= -SWIPE_THRESHOLD) {
      lockedRef.current = true;
      setDragX(0);
      onChoice(false);
    } else {
      setDragX(0);
    }
  };

  const rotation = Math.max(-10, Math.min(10, dragX * 0.06));
  const approveOpacity = Math.min(1, Math.max(0, dragX / SWIPE_THRESHOLD));
  const trashOpacity = Math.min(1, Math.max(0, -dragX / SWIPE_THRESHOLD));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]/70">
          swipe left = trash · right = approve
        </span>
        <span className="rounded-full border-2 border-[#111111] bg-[#F5B700] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111111] shadow-[2px_2px_0px_#111111]">
          {index + 1}/{total}
        </span>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{
          transform: `translateX(${dragX}px) rotate(${rotation}deg)`,
          transition: isDragging ? "none" : "transform 180ms ease-out",
          touchAction: "pan-y",
        }}
        className="relative select-none cursor-grab active:cursor-grabbing rounded-2xl border-2 border-[#111111] bg-[#FFFDF7] p-6 shadow-[5px_5px_0px_#111111]"
      >
        {approveOpacity > 0.15 && (
          <div
            style={{ opacity: approveOpacity }}
            className="pointer-events-none absolute right-4 top-4 rotate-6 rounded-lg border-2 border-[#111111] bg-[#F5B700] px-3 py-1 font-mono text-xs font-extrabold uppercase text-[#111111] shadow-[2px_2px_0px_#111111]"
          >
            approve ✓
          </div>
        )}

        {trashOpacity > 0.15 && (
          <div
            style={{ opacity: trashOpacity }}
            className="pointer-events-none absolute left-4 top-4 -rotate-6 rounded-lg border-2 border-[#111111] bg-[#D92534] px-3 py-1 font-mono text-xs font-extrabold uppercase text-[#FFFDF7] shadow-[2px_2px_0px_#111111]"
          >
            trash ✕
          </div>
        )}

        <div className="mb-4 inline-flex items-center rounded-full border-2 border-[#111111] bg-[#FDF5E2] px-3 py-1 text-xs font-bold lowercase text-[#111111]">
          {idea.type}
        </div>

        <h2 className="mb-3 text-2xl font-extrabold leading-tight lowercase tracking-tight text-[#111111]">
          {idea.headline}
        </h2>

        <p className="text-base leading-relaxed lowercase text-[#111111]/85">
          {idea.angle}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => onChoice(false)}
          className="flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-[#111111] bg-[#FFFDF7] text-base font-extrabold lowercase text-[#111111] shadow-[3px_3px_0px_#111111] transition-transform hover:bg-[#FDF5E2] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <span aria-hidden="true">✕</span>
          <span>trash</span>
        </button>
        <button
          type="button"
          onClick={() => onChoice(true)}
          className="flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-[#111111] bg-[#F5B700] text-base font-extrabold lowercase text-[#111111] shadow-[3px_3px_0px_#111111] transition-transform hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <span aria-hidden="true">✓</span>
          <span>approve</span>
        </button>
      </div>
    </div>
  );
}

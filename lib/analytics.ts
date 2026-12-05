"use client";

import { useCallback, useEffect, useState } from "react";
import { TEAM_TAG } from "./jammie-config";

export type JammieEventName =
  | "page_open"
  | "ideas_generated"
  | "share_tapped"
  | "waitlist_clicked";

export type JammieEventPayload = Record<
  string,
  string | number | boolean | undefined
>;

declare global {
  interface Window {
    va?: (
      type: "event",
      options: { name: string; data?: Record<string, string | number | boolean> }
    ) => void;
    jammieTrack?: (
      eventName: JammieEventName,
      payload?: JammieEventPayload
    ) => void;
  }
}

function sanitizePayload(
  payload?: JammieEventPayload
): Record<string, string | number | boolean> | undefined {
  if (!payload) return undefined;
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

/**
 * Lightweight event tracker ready for Vercel Analytics and Jammie's build-kit tracker.
 */
export function trackEvent(
  eventName: JammieEventName,
  payload?: JammieEventPayload
): void {
  if (typeof window === "undefined") return;

  const data = sanitizePayload({
    team: TEAM_TAG,
    ...payload,
  });

  // 1. Vercel Analytics (window.va) if installed/injected
  try {
    window.va?.("event", { name: eventName, data });
  } catch {
    // ignore analytics errors
  }

  // 2. Jammie build-kit global tracker hook if present
  try {
    window.jammieTrack?.(eventName, data);
  } catch {
    // ignore analytics errors
  }

  // 3. Optional custom tracking endpoint via navigator.sendBeacon
  const endpoint = process.env.NEXT_PUBLIC_JAMMIE_TRACK_ENDPOINT;
  if (endpoint && typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const body = JSON.stringify({
        event: eventName,
        payload: data,
        ts: Date.now(),
      });
      navigator.sendBeacon(endpoint, body);
    } catch {
      // ignore beacon errors
    }
  }
}

const LOCAL_COUNTER_KEY = "mini_jammie_toast_count";
const BASE_SEED_COUNT = 128;

/**
 * Subtle in-page live counter hook ready to connect to any tracking endpoint.
 * Falls back to a lightweight local session counter when no remote endpoint is configured.
 */
export function useLiveIdeaCounter() {
  const [count, setCount] = useState<number>(BASE_SEED_COUNT);

  useEffect(() => {
    let cancelled = false;
    const endpoint = process.env.NEXT_PUBLIC_JAMMIE_COUNTER_ENDPOINT;

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (endpoint) {
      fetch(endpoint)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { count?: number } | null) => {
          if (!cancelled && typeof data?.count === "number") {
            setCount(data.count);
          }
        })
        .catch(() => {
          // Keep fallback count silently
        });
    } else {
      timer = setTimeout(() => {
        if (cancelled) return;
        try {
          const stored = window.localStorage.getItem(LOCAL_COUNTER_KEY);
          if (stored) {
            const parsed = Number.parseInt(stored, 10);
            if (!Number.isNaN(parsed) && parsed >= BASE_SEED_COUNT) {
              setCount(parsed);
            }
          }
        } catch {
          // ignore storage errors
        }
      }, 0);
    }

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const increment = useCallback((by = 1) => {
    setCount((prev) => {
      const next = prev + by;
      try {
        window.localStorage.setItem(LOCAL_COUNTER_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    const endpoint = process.env.NEXT_PUBLIC_JAMMIE_COUNTER_ENDPOINT;
    if (endpoint && typeof navigator !== "undefined" && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(endpoint, JSON.stringify({ delta: by }));
      } catch {
        // ignore beacon errors
      }
    }
  }, []);

  return { count, increment };
}

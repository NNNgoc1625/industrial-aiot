"use client";
import { useEffect, useState } from "react";

/** Counter that increases every `everyMs`, used as a cache-buster for the live snapshot images. */
export function useTick(everyMs = 3000) {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setTick(Date.now());
    }, everyMs);
    return () => window.clearInterval(timer);
  }, [everyMs]);
  return tick;
}

"use client";

import { useEffect, useState } from "react";

/**
 * Current time, ticking every `ms`. Returns null on the server and on the
 * first client render so the markup hydrates cleanly.
 */
export function useNow(ms = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, ms);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [ms]);
  return now;
}

"use client";

/**
 * Re-export hook from next-themes for convenience.
 * Also provides a mounted guard to prevent hydration mismatches.
 */

import { useTheme as useNextTheme } from "next-themes";
import { useEffect, useState } from "react";

export function useTheme() {
  const theme = useNextTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  return { ...theme, mounted };
}

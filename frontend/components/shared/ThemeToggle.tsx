"use client";

/**
 * Dark/Light mode toggle button using next-themes.
 */

import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  if (!mounted) return <div className="w-9 h-9" />;

  const cycleTheme = () => {
    if (theme === "dark") setTheme("light");
    else if (theme === "light") setTheme("system");
    else setTheme("dark");
  };

  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <button
      id="theme-toggle"
      onClick={cycleTheme}
      aria-label={`Switch theme (currently ${theme})`}
      className={cn(
        "flex items-center justify-center",
        "w-9 h-9 rounded-lg",
        "text-[var(--text-secondary)]",
        "hover:text-[var(--text-primary)]",
        "hover:bg-[var(--interactive-secondary)]",
        "transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-purple)]",
        className
      )}
    >
      <Icon size={18} strokeWidth={1.8} />
    </button>
  );
}

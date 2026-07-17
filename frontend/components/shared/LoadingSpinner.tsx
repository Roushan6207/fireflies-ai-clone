"use client";

import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "w-4 h-4 border-2",
  md: "w-7 h-7 border-2",
  lg: "w-12 h-12 border-3",
};

/**
 * Animated spinner using the brand gradient colors.
 */
export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        SIZE_CLASSES[size],
        "rounded-full",
        "border-[var(--border-strong)]",
        "border-t-[var(--color-brand-purple)]",
        "animate-spin",
        className
      )}
    />
  );
}

/**
 * Full-page loading state.
 */
export function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-[var(--text-muted)]">Loading…</p>
      </div>
    </div>
  );
}

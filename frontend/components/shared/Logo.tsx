"use client";

/**
 * Fireflies.ai brand logo — gradient SVG icon + wordmark.
 * Matches the official logo gradient from #E82A73 → #9B4AB0 → #3B73FF.
 */

import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { icon: 24, text: "text-base" },
  md: { icon: 30, text: "text-xl" },
  lg: { icon: 38, text: "text-2xl" },
};

export function Logo({ showText = true, size = "md", className }: LogoProps) {
  const { icon, text } = SIZES[size];

  return (
    <Link
      href="/meetings"
      className={cn("flex items-center gap-2.5 select-none", className)}
      aria-label="Fireflies home"
    >
      {/* Gradient grid icon — matches the Fireflies logo geometry */}
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ff-logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"   stopColor="#E82A73" />
            <stop offset="50%"  stopColor="#9B4AB0" />
            <stop offset="100%" stopColor="#3B73FF" />
          </linearGradient>
        </defs>
        {/* Top-left block */}
        <rect x="1"  y="1"  width="10" height="10" rx="2" fill="url(#ff-logo-grad)" opacity="0.9" />
        {/* Bottom-right block */}
        <rect x="13" y="13" width="10" height="10" rx="2" fill="url(#ff-logo-grad)" opacity="0.9" />
        {/* Top-right block (lighter) */}
        <rect x="13" y="1"  width="10" height="10" rx="2" fill="url(#ff-logo-grad)" opacity="0.5" />
        {/* Bottom-left block (lighter) */}
        <rect x="1"  y="13" width="10" height="10" rx="2" fill="url(#ff-logo-grad)" opacity="0.5" />
      </svg>

      {showText && (
        <span
          className={cn(
            "font-bold tracking-tight",
            text,
            "bg-gradient-to-r from-[#E82A73] via-[#9B4AB0] to-[#3B73FF]",
            "bg-clip-text text-transparent"
          )}
        >
          fireflies
        </span>
      )}
    </Link>
  );
}

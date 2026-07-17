"use client";

/**
 * Sidebar — Fireflies-style left navigation panel.
 *
 * Features:
 * - Fixed position, 240px wide
 * - Logo at top
 * - Primary nav items (Meetings, Search, Analytics, Integrations)
 * - Secondary nav at bottom (Settings)
 * - Logged-in user profile at the very bottom
 * - Active route highlighting with left gradient border accent
 * - "Coming Soon" badge for Integrations
 * - Smooth hover/active transitions
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mic,
  Search,
  BarChart2,
  Plug,
  Settings,
  Bell,
  ChevronDown,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NAV_ITEMS, NAV_BOTTOM_ITEMS, DEFAULT_USER_NAME, DEFAULT_USER_AVATAR } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

// Lucide icon map
const ICON_MAP: Record<string, React.ElementType> = {
  Mic,
  Search,
  BarChart2,
  Plug,
  Settings,
  Bell,
};

interface SidebarNavItemProps {
  label: string;
  href: string;
  icon: string;
  badge?: string;
  isActive: boolean;
}

function SidebarNavItem({ label, href, icon, badge, isActive }: SidebarNavItemProps) {
  const Icon = ICON_MAP[icon] ?? Mic;

  return (
    <Link
      href={href}
      id={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className={cn(
        "sidebar-nav-item group",
        isActive && "active"
      )}
    >
      <Icon
        size={18}
        strokeWidth={isActive ? 2.2 : 1.8}
        className={cn(
          "flex-shrink-0 transition-colors duration-150",
          isActive
            ? "text-[var(--text-primary)]"
            : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
        )}
      />
      <span className="flex-1 text-sm">{label}</span>
      {badge && (
        <span className="badge-coming-soon hidden group-hover:inline-block lg:inline-block">
          {badge}
        </span>
      )}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/meetings") return pathname.startsWith("/meetings");
    return pathname.startsWith(href);
  };

  return (
    <aside className="sidebar" aria-label="Main navigation">
      {/* ── Logo ────────────────────────────────────────────── */}
      <div className="flex items-center px-4 h-16 border-b border-[var(--border-default)]">
        <Logo showText size="sm" />
      </div>

      {/* ── Primary Navigation ──────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {/* Section label */}
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          Workspace
        </p>

        {NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.href}
            {...item}
            isActive={isActive(item.href)}
          />
        ))}

        {/* Divider */}
        <div className="my-4 border-t border-[var(--border-default)]" />

        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          Account
        </p>

        {NAV_BOTTOM_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.href}
            {...item}
            isActive={isActive(item.href)}
          />
        ))}
      </nav>

      {/* ── User Profile ────────────────────────────────────── */}
      <div className="border-t border-[var(--border-default)] p-3">
        <button
          id="user-profile-button"
          className={cn(
            "flex items-center gap-2.5 w-full rounded-lg px-2 py-2",
            "hover:bg-[var(--interactive-secondary)]",
            "transition-colors duration-150 group text-left"
          )}
          aria-label="User profile menu"
        >
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarImage src={DEFAULT_USER_AVATAR} alt={DEFAULT_USER_NAME} />
            <AvatarFallback className="text-xs bg-[var(--interactive-primary)] text-white">
              {getInitials(DEFAULT_USER_NAME)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate leading-tight">
              {DEFAULT_USER_NAME}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              Free Plan
            </p>
          </div>
          <ChevronDown
            size={14}
            className="text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors flex-shrink-0"
          />
        </button>
      </div>
    </aside>
  );
}

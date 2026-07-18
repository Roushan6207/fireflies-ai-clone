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
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NAV_ITEMS, NAV_BOTTOM_ITEMS, DEFAULT_USER_NAME, DEFAULT_USER_AVATAR } from "@/lib/constants";
import { getInitials } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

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
  onNavigate?: () => void;
}

function SidebarNavItem({ label, href, icon, badge, isActive, onNavigate }: SidebarNavItemProps) {
  const Icon = ICON_MAP[icon] ?? Mic;

  return (
    <Link
      href={href}
      id={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className={cn(
        "group relative flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl transition-all duration-200",
        isActive 
          ? "bg-[var(--interactive-secondary)] text-[var(--text-primary)]" 
          : "text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
      )}
      onClick={onNavigate}
    >
      {/* Floating Active Indicator */}
      {isActive && (
        <div className="absolute left-0 w-[4px] h-[60%] bg-[var(--gradient-brand)] rounded-r-full shadow-[var(--shadow-brand)] transition-all duration-300" />
      )}

      <Icon
        size={18}
        strokeWidth={isActive ? 2 : 1.75}
        className={cn(
          "flex-shrink-0 transition-colors duration-200",
          isActive
            ? "text-[var(--color-brand-purple)]"
            : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
        )}
      />
      <span className={cn("flex-1 text-[14px] font-medium tracking-tight")}>{label}</span>
      {badge && (
        <span className="badge-coming-soon hidden group-hover:inline-block lg:inline-block shadow-sm">
          {badge}
        </span>
      )}
    </Link>
  );
}

interface SidebarProps {
  isOpen?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ isOpen = false, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/meetings") return pathname.startsWith("/meetings");
    return pathname.startsWith(href);
  };

  return (
    <aside className={cn("sidebar border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/95 backdrop-blur-xl", isOpen && "open")} aria-label="Main navigation">
      {/* ── Logo ────────────────────────────────────────────── */}
      <div className="flex items-center px-6 h-[72px]">
        <Logo showText size="sm" />
      </div>

      {/* ── Primary Navigation ──────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-2 space-y-1 custom-scrollbar">
        {/* Section label */}
        <p className="px-5 mt-2 mb-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
          Workspace
        </p>

        {NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.href}
            {...item}
            isActive={isActive(item.href)}
            onNavigate={onNavigate}
          />
        ))}

        {/* Divider */}
        <div className="my-5 mx-4 border-t border-[var(--border-subtle)]" />

        <p className="px-5 mb-2 text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
          Account
        </p>

        {NAV_BOTTOM_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.href}
            {...item}
            isActive={isActive(item.href)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      {/* ── User Profile ────────────────────────────────────── */}
      <div className="p-4 border-t border-[var(--border-subtle)] bg-gradient-to-b from-transparent to-[var(--bg-base)]">
        <DropdownMenu>
          <DropdownMenuTrigger
            id="user-profile-button"
            className={cn(
              "flex items-center gap-3 w-full rounded-xl px-2.5 py-2.5",
              "hover:bg-[var(--bg-card-hover)] hover:shadow-sm border border-transparent hover:border-[var(--border-subtle)]",
              "transition-all duration-200 group text-left focus:outline-none"
            )}
            aria-label="User profile menu"
          >
            <Avatar className="w-9 h-9 flex-shrink-0 ring-2 ring-[var(--border-subtle)] group-hover:ring-[var(--border-brand)] transition-all">
              <AvatarImage src={DEFAULT_USER_AVATAR} alt={DEFAULT_USER_NAME} />
              <AvatarFallback className="text-[11px] font-bold bg-[var(--interactive-primary)] text-white">
                {getInitials(DEFAULT_USER_NAME)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-semibold text-[var(--text-primary)] truncate leading-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-[image:var(--gradient-brand)] transition-colors">
                {DEFAULT_USER_NAME}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-success)] shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <p className="text-[11px] font-medium text-[var(--text-muted)] truncate">
                  Pro Plan
                </p>
              </div>
            </div>
            <ChevronDown
              size={14}
              className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52 p-2 bg-[var(--bg-card)] border-[var(--border-subtle)] rounded-xl shadow-[var(--shadow-modal)] mb-2">
            <DropdownMenuItem className="p-2 text-[13px] rounded-lg hover:bg-[var(--bg-elevated)] focus:bg-[var(--bg-elevated)] cursor-pointer">
              Workspace Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="p-2 text-[13px] rounded-lg hover:bg-[var(--bg-elevated)] focus:bg-[var(--bg-elevated)] cursor-pointer">
              Billing & Plans
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[var(--border-subtle)] my-1" />
            <DropdownMenuItem className="p-2 text-[13px] text-[var(--status-error)] hover:bg-[var(--status-error)]/10 focus:bg-[var(--status-error)]/10 focus:text-[var(--status-error)] rounded-lg cursor-pointer">
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}

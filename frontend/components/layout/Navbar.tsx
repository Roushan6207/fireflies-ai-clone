"use client";

/**
 * Navbar — top bar that appears across all dashboard pages.
 *
 * Contains:
 * - Mobile menu toggle
 * - Dynamic page title (passed as prop)
 * - Global search input with Cmd+K / Ctrl+K shortcut
 * - Data-driven notifications dropdown (scrollable, dismissible, mark-all-read)
 * - Dark/Light theme toggle
 * - Expanded user avatar / account dropdown
 */

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Bell,
  Menu,
  FileText,
  Plug,
  CalendarCheck,
  Sparkles,
  X,
  Inbox,
  UserRound,
  Building2,
  Settings as SettingsIcon,
  Keyboard,
  HelpCircle,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DEFAULT_USER_NAME, DEFAULT_USER_EMAIL, DEFAULT_USER_AVATAR } from "@/lib/constants";
import { getInitials } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Notification {
  id: string;
  /** Lucide icon key — mapped to an actual icon below */
  icon: "FileText" | "Plug" | "CalendarCheck" | "Sparkles";
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
}

/* icon-name → component + ring colour */
const NOTIFICATION_ICON_MAP: Record<
  Notification["icon"],
  { Component: React.ElementType; bg: string; text: string }
> = {
  FileText: {
    Component: FileText,
    bg: "bg-blue-500/15",
    text: "text-blue-500",
  },
  Plug: {
    Component: Plug,
    bg: "bg-emerald-500/15",
    text: "text-emerald-500",
  },
  CalendarCheck: {
    Component: CalendarCheck,
    bg: "bg-amber-500/15",
    text: "text-amber-500",
  },
  Sparkles: {
    Component: Sparkles,
    bg: "bg-purple-500/15",
    text: "text-purple-500",
  },
};

/* ------------------------------------------------------------------ */
/*  Default seed data                                                  */
/* ------------------------------------------------------------------ */

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    icon: "FileText",
    title: "Transcript Ready",
    description: 'Your meeting "Q3 Roadmap" finished processing.',
    timestamp: "2 min ago",
    unread: true,
  },
  {
    id: "n2",
    icon: "Plug",
    title: "New Integration",
    description: "Slack integration is now available.",
    timestamp: "1 hr ago",
    unread: false,
  },
  {
    id: "n3",
    icon: "CalendarCheck",
    title: "Meeting Scheduled",
    description: "Design Review with the team starts in 30 min.",
    timestamp: "28 min ago",
    unread: true,
  },
  {
    id: "n4",
    icon: "Sparkles",
    title: "AI Summary Generated",
    description: 'Summary for "Sprint Planning" is ready to view.',
    timestamp: "3 hr ago",
    unread: false,
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface NavbarProps {
  title?: string;
  onMobileMenuToggle?: () => void;
}

export function Navbar({ title = "Meetings", onMobileMenuToggle }: NavbarProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const hasUnread = notifications.some((n) => n.unread);

  /* ---- Passive scroll listener ---- */
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ---- Cmd+K / Ctrl+K → focus search ---- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* ---- Notification helpers ---- */
  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  /* ---- Search ---- */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  /* ---- Profile menu items ---- */
  const profileItems: {
    label: string;
    icon: React.ElementType;
    href?: string;
    destructive?: boolean;
  }[] = [
    { label: "My Profile", icon: UserRound, href: "/settings/profile" },
    { label: "Workspace", icon: Building2, href: "/settings/workspace" },
    { label: "Settings", icon: SettingsIcon, href: "/settings" },
    { label: "Keyboard Shortcuts", icon: Keyboard },
    { label: "Help & Support", icon: HelpCircle },
  ];

  return (
    <header
      className={cn(
        "navbar sticky top-0 z-30 transition-all duration-300",
        scrolled
          ? "bg-[var(--bg-base)]/80 backdrop-blur-xl border-b border-[var(--border-subtle)] shadow-sm"
          : "bg-transparent border-transparent"
      )}
      id="main-navbar"
      role="banner"
    >
      {/* Mobile menu toggle */}
      <button
        className="mr-3 lg:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        onClick={onMobileMenuToggle}
        aria-label="Toggle mobile menu"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] mr-8 hidden sm:block">
        {title}
      </h1>

      {/* Search bar */}
      <form
        onSubmit={handleSearch}
        className="relative min-w-0 flex-1 group"
        role="search"
      >
        <Search
          size={16}
          strokeWidth={2}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors group-focus-within:text-[var(--interactive-primary)] pointer-events-none"
        />
        <input
          ref={searchInputRef}
          id="global-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search meetings, transcripts, people..."
          className="w-full bg-[var(--bg-input)]/80 backdrop-blur-md hover:bg-[var(--bg-card)] focus:bg-[var(--bg-card)] border border-[var(--border-default)] focus:border-[var(--interactive-primary)] rounded-2xl pl-11 pr-16 py-2.5 text-[14px] text-[var(--text-primary)] transition-all duration-200 outline-none focus:ring-4 focus:ring-[var(--interactive-primary)]/15 shadow-inner"
          aria-label="Search meetings and transcripts"
        />
        {/* Keyboard hint */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 opacity-70 pointer-events-none">
          <kbd className="text-[10px] font-semibold text-[var(--text-muted)] bg-[var(--bg-overlay)] border border-[var(--border-default)] rounded px-1.5 py-0.5">
            ⌘
          </kbd>
          <kbd className="text-[10px] font-semibold text-[var(--text-muted)] bg-[var(--bg-overlay)] border border-[var(--border-default)] rounded px-1.5 py-0.5">
            K
          </kbd>
        </div>
      </form>

      {/* Right-side controls */}
      <div className="ml-4 flex shrink-0 items-center gap-1.5 border-l border-[var(--border-subtle)] pl-4">
        {/* ============================================================ */}
        {/*  Notifications Dropdown                                      */}
        {/* ============================================================ */}
        <DropdownMenu>
          <DropdownMenuTrigger
            id="notifications-button"
            className={cn(
              "relative flex items-center justify-center",
              "w-10 h-10 rounded-xl",
              "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              "hover:bg-[var(--bg-card-hover)] border border-transparent hover:border-[var(--border-subtle)]",
              "transition-all duration-200 shadow-sm focus:outline-none"
            )}
            aria-label="Notifications"
          >
            <Bell size={18} strokeWidth={2} />
            {/* Unread dot */}
            {hasUnread && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[var(--color-brand-pink)] rounded-full shadow-[0_0_8px_rgba(255,51,102,0.6)]" />
            )}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-[360px] p-0 bg-[var(--bg-card)] border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-modal)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
              <span className="font-semibold text-[14px] text-[var(--text-primary)]">
                Notifications
              </span>
              {hasUnread && (
                <button
                  onClick={markAllRead}
                  className="text-[12px] text-[var(--text-brand)] hover:underline font-medium transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* Scrollable list */}
            {notifications.length > 0 ? (
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar flex flex-col py-1">
                {notifications.map((n) => {
                  const iconMeta = NOTIFICATION_ICON_MAP[n.icon];
                  const IconComp = iconMeta.Component;

                  return (
                    <DropdownMenuItem
                      key={n.id}
                      className="flex items-start gap-3 px-4 py-3 rounded-none hover:bg-[var(--bg-elevated)] focus:bg-[var(--bg-elevated)] cursor-pointer transition-colors"
                      onSelect={(e) => e.preventDefault()}
                    >
                      {/* Icon circle */}
                      <span
                        className={cn(
                          "flex shrink-0 items-center justify-center w-9 h-9 rounded-full mt-0.5",
                          iconMeta.bg
                        )}
                      >
                        <IconComp size={16} className={iconMeta.text} />
                      </span>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {n.unread && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-pink)] shrink-0" />
                          )}
                          <span className="font-semibold text-[13px] text-[var(--text-primary)] truncate">
                            {n.title}
                          </span>
                        </div>
                        <p className="text-[12px] text-[var(--text-muted)] mt-0.5 line-clamp-2">
                          {n.description}
                        </p>
                        <span className="text-[11px] text-[var(--text-muted)] opacity-70 mt-1 block">
                          {n.timestamp}
                        </span>
                      </div>

                      {/* Dismiss button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissNotification(n.id);
                        }}
                        className="shrink-0 p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
                        aria-label={`Dismiss notification: ${n.title}`}
                      >
                        <X size={14} />
                      </button>
                    </DropdownMenuItem>
                  );
                })}
              </div>
            ) : (
              /* Empty state */
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <span className="flex items-center justify-center w-12 h-12 rounded-full bg-[var(--bg-elevated)] mb-3">
                  <Inbox size={22} className="text-[var(--text-muted)]" />
                </span>
                <p className="text-[14px] font-medium text-[var(--text-primary)]">
                  All caught up!
                </p>
                <p className="text-[12px] text-[var(--text-muted)] mt-1">
                  No new notifications right now.
                </p>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* ============================================================ */}
        {/*  Profile / Account Dropdown                                  */}
        {/* ============================================================ */}
        <DropdownMenu>
          <DropdownMenuTrigger
            id="user-avatar-button"
            className="ml-2 rounded-full ring-2 ring-transparent transition-all duration-200 hover:ring-[var(--interactive-primary)] hover:ring-offset-2 hover:ring-offset-[var(--bg-base)] focus:outline-none"
            aria-label="User menu"
          >
            <Avatar className="h-9 w-9 shadow-sm">
              <AvatarImage src={DEFAULT_USER_AVATAR} alt={DEFAULT_USER_NAME} />
              <AvatarFallback className="bg-[var(--interactive-primary)] text-xs text-white">
                {getInitials(DEFAULT_USER_NAME)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="mt-2 w-56 rounded-xl border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 shadow-[var(--shadow-modal)]"
          >
            {/* User info header */}
            <div className="mb-1 flex flex-col border-b border-[var(--border-subtle)] p-2 pb-3">
              <span className="text-[14px] font-bold text-[var(--text-primary)]">
                {DEFAULT_USER_NAME}
              </span>
              <span className="text-[12px] text-[var(--text-muted)]">
                {DEFAULT_USER_EMAIL}
              </span>
            </div>

            {/* Menu items */}
            {profileItems.map((item) => (
              <DropdownMenuItem
                key={item.label}
                onClick={() => item.href && router.push(item.href)}
                className="cursor-pointer rounded-lg p-2 text-[13px] focus:bg-[var(--bg-elevated)] flex items-center gap-2.5"
              >
                <item.icon size={15} className="text-[var(--text-muted)]" />
                <span>{item.label}</span>
              </DropdownMenuItem>
            ))}

            <DropdownMenuSeparator className="my-1 bg-[var(--border-subtle)]" />

            {/* Destructive log out */}
            <DropdownMenuItem 
              onClick={() => {
                toast.success("Logged out successfully");
                router.push("/");
              }}
              className="cursor-pointer rounded-lg p-2 text-[13px] text-[var(--status-error)] focus:bg-[var(--status-error)]/10 focus:text-[var(--status-error)] flex items-center gap-2.5"
            >
              <LogOut size={15} />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

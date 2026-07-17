"use client";

/**
 * Navbar — top bar that appears across all dashboard pages.
 *
 * Contains:
 * - Dynamic page title (passed as prop)
 * - Global search input with keyboard shortcut hint
 * - Notifications bell
 * - Dark/Light theme toggle
 * - User avatar with account dropdown
 */

import { useState, useEffect } from "react";
import { Search, Bell, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DEFAULT_USER_NAME, DEFAULT_USER_AVATAR } from "@/lib/constants";
import { getInitials } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface NavbarProps {
  title?: string;
  onMobileMenuToggle?: () => void;
}

export function Navbar({ title = "Meetings", onMobileMenuToggle }: NavbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header 
      className={cn(
        "navbar sticky top-0 z-30 transition-all duration-300",
        scrolled ? "bg-[var(--bg-base)]/80 backdrop-blur-xl border-b border-[var(--border-subtle)] shadow-sm" : "bg-transparent border-transparent"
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
        {/* Notifications */}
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
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[var(--color-brand-pink)] rounded-full shadow-[0_0_8px_rgba(255,51,102,0.6)]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-2 bg-[var(--bg-card)] border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-modal)]">
            <div className="flex items-center justify-between p-2 pb-3 border-b border-[var(--border-subtle)]">
              <span className="font-semibold text-[14px] text-[var(--text-primary)]">Notifications</span>
              <button className="text-[12px] text-[var(--text-brand)] hover:underline font-medium">Mark all read</button>
            </div>
            <div className="flex flex-col py-2 space-y-1">
              <DropdownMenuItem className="flex flex-col items-start gap-1 p-3 rounded-xl hover:bg-[var(--bg-elevated)] focus:bg-[var(--bg-elevated)] cursor-pointer">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-brand-pink)]" />
                  <span className="font-semibold text-[13px] text-[var(--text-primary)]">Transcript Ready</span>
                </div>
                <span className="text-[12px] text-[var(--text-muted)] pl-4">Your meeting "Q3 Roadmap" finished processing.</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex flex-col items-start gap-1 p-3 rounded-xl hover:bg-[var(--bg-elevated)] focus:bg-[var(--bg-elevated)] cursor-pointer">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--text-muted)] opacity-50" />
                  <span className="font-semibold text-[13px] text-[var(--text-primary)]">New Integration</span>
                </div>
                <span className="text-[12px] text-[var(--text-muted)] pl-4">Slack integration is now available.</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* Profile / account */}
        <DropdownMenu>
          <DropdownMenuTrigger
            id="user-avatar-button"
            className="ml-2 rounded-full ring-2 ring-transparent transition-all duration-200 hover:ring-[var(--interactive-primary)] hover:ring-offset-2 hover:ring-offset-[var(--bg-base)] focus:outline-none"
            aria-label="User menu"
          >
            <Avatar className="h-9 w-9 shadow-sm">
              <AvatarImage src={DEFAULT_USER_AVATAR} alt={DEFAULT_USER_NAME} />
              <AvatarFallback className="bg-[var(--interactive-primary)] text-xs text-white">{getInitials(DEFAULT_USER_NAME)}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="mt-2 w-56 rounded-xl border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 shadow-[var(--shadow-modal)]">
            <div className="mb-1 flex flex-col border-b border-[var(--border-subtle)] p-2 pb-3">
              <span className="text-[14px] font-bold text-[var(--text-primary)]">{DEFAULT_USER_NAME}</span>
              <span className="text-[12px] text-[var(--text-muted)]">alex@company.com</span>
            </div>
            <DropdownMenuItem className="cursor-pointer rounded-lg p-2 text-[13px] focus:bg-[var(--bg-elevated)]">My Account</DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer rounded-lg p-2 text-[13px] focus:bg-[var(--bg-elevated)]">Preferences</DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-[var(--border-subtle)]" />
            <DropdownMenuItem className="cursor-pointer rounded-lg p-2 text-[13px] text-[var(--status-error)] focus:bg-[var(--status-error)]/10 focus:text-[var(--status-error)]">Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

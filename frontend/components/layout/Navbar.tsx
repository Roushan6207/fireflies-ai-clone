"use client";

/**
 * Navbar — top bar that appears across all dashboard pages.
 *
 * Contains:
 * - Dynamic page title (passed as prop)
 * - Global search input with keyboard shortcut hint
 * - Notifications bell
 * - Dark/Light theme toggle
 * - User avatar with dropdown
 */

import { useState } from "react";
import { Search, Bell, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DEFAULT_USER_NAME, DEFAULT_USER_AVATAR } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

interface NavbarProps {
  title?: string;
  onMobileMenuToggle?: () => void;
}

export function Navbar({ title = "Meetings", onMobileMenuToggle }: NavbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header className="navbar" id="main-navbar" role="banner">
      {/* Mobile menu toggle */}
      <button
        className="mr-3 lg:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        onClick={onMobileMenuToggle}
        aria-label="Toggle mobile menu"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <h1 className="text-base font-semibold text-[var(--text-primary)] mr-6 hidden sm:block">
        {title}
      </h1>

      {/* Search bar */}
      <form
        onSubmit={handleSearch}
        className="flex-1 max-w-md relative"
        role="search"
      >
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
        />
        <input
          id="global-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search meetings, transcripts…"
          className="search-input"
          aria-label="Search meetings and transcripts"
        />
        {/* Keyboard hint */}
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 text-[10px] text-[var(--text-muted)] bg-[var(--bg-overlay)] border border-[var(--border-default)] rounded px-1.5 py-0.5 pointer-events-none">
          ↵
        </kbd>
      </form>

      {/* Right-side controls */}
      <div className="flex items-center gap-1 ml-4">
        {/* Notifications */}
        <button
          id="notifications-button"
          className={cn(
            "relative flex items-center justify-center",
            "w-9 h-9 rounded-lg",
            "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            "hover:bg-[var(--interactive-secondary)]",
            "transition-all duration-150"
          )}
          aria-label="Notifications"
        >
          <Bell size={18} strokeWidth={1.8} />
          {/* Unread dot */}
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[var(--color-brand-pink)] rounded-full" />
        </button>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* User avatar */}
        <button
          id="user-avatar-button"
          className={cn(
            "ml-1 rounded-full",
            "ring-2 ring-transparent",
            "hover:ring-[var(--border-brand)]",
            "transition-all duration-150"
          )}
          aria-label="User menu"
        >
          <Avatar className="w-8 h-8">
            <AvatarImage src={DEFAULT_USER_AVATAR} alt={DEFAULT_USER_NAME} />
            <AvatarFallback className="text-xs bg-[var(--interactive-primary)] text-white">
              {getInitials(DEFAULT_USER_NAME)}
            </AvatarFallback>
          </Avatar>
        </button>
      </div>
    </header>
  );
}

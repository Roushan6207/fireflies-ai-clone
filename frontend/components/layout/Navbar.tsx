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

import { useState, useEffect } from "react";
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
        className="flex-1 max-w-2xl relative group"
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
      <div className="flex items-center gap-2 ml-6">
        {/* Notifications */}
        <button
          id="notifications-button"
          className={cn(
            "relative flex items-center justify-center",
            "w-10 h-10 rounded-xl",
            "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            "hover:bg-[var(--bg-card-hover)] border border-transparent hover:border-[var(--border-subtle)]",
            "transition-all duration-200 shadow-sm"
          )}
          aria-label="Notifications"
        >
          <Bell size={18} strokeWidth={2} />
          {/* Unread dot */}
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[var(--color-brand-pink)] rounded-full shadow-[0_0_8px_rgba(255,51,102,0.6)]" />
        </button>

        {/* Theme toggle */}
        <ThemeToggle />

        {/* User avatar */}
        <button
          id="user-avatar-button"
          className={cn(
            "ml-2 rounded-full",
            "ring-2 ring-transparent",
            "hover:ring-[var(--interactive-primary)] hover:ring-offset-2 hover:ring-offset-[var(--bg-base)]",
            "transition-all duration-200"
          )}
          aria-label="User menu"
        >
          <Avatar className="w-9 h-9 shadow-sm">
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

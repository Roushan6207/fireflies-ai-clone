/**
 * App-wide constants — navigation config, source labels, color maps.
 */

import type { NavItem, MeetingSource } from "@/types";

// ---------------------------------------------------------------------------
// Navigation items for the sidebar
// ---------------------------------------------------------------------------

export const NAV_ITEMS: NavItem[] = [
  { label: "Meetings",     href: "/meetings",      icon: "Mic" },
  { label: "Search",       href: "/search",        icon: "Search" },
  { label: "Analytics",    href: "/analytics",     icon: "BarChart2" },
  { label: "Integrations", href: "/integrations",  icon: "Plug",       badge: "Coming Soon" },
];

export const NAV_BOTTOM_ITEMS: NavItem[] = [
  { label: "Settings", href: "/settings", icon: "Settings" },
];

// ---------------------------------------------------------------------------
// Meeting source display metadata
// ---------------------------------------------------------------------------

export const SOURCE_LABELS: Record<MeetingSource, { label: string; color: string }> = {
  zoom:         { label: "Zoom",         color: "#2D8CFF" },
  google_meet:  { label: "Google Meet",  color: "#00AC47" },
  teams:        { label: "MS Teams",     color: "#6264A7" },
  upload:       { label: "Uploaded",     color: "#7C3AED" },
  other:        { label: "Other",        color: "#6B7280" },
};

// ---------------------------------------------------------------------------
// Speaker color palette for transcript display
// ---------------------------------------------------------------------------

export const SPEAKER_COLORS: Record<string, string> = {
  "Alex Johnson": "bg-blue-500 text-blue-50",
  "Sarah Chen": "bg-purple-500 text-purple-50",
  "Marcus Williams": "bg-emerald-500 text-emerald-50",
  "Priya Patel": "bg-amber-500 text-amber-50",
  "Tom Reynolds": "bg-rose-500 text-rose-50",
};

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

export const APP_NAME = "Fireflies";
export const DEFAULT_USER_NAME = "Roushan Kumar";
export const DEFAULT_USER_EMAIL = "roushankumar172911@gmail.com";
export const DEFAULT_USER_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=alex";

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

export const SPEAKER_COLORS: string[] = [
  "#7C3AED", // purple
  "#3B73FF", // blue
  "#E82A73", // pink
  "#10B981", // green
  "#F59E0B", // amber
  "#6366F1", // indigo
  "#EC4899", // rose
  "#14B8A6", // teal
];

/**
 * Map a speaker name to a consistent color from the palette.
 */
export function getSpeakerColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return SPEAKER_COLORS[Math.abs(hash) % SPEAKER_COLORS.length];
}

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

export const APP_NAME = "Fireflies";
export const DEFAULT_USER_NAME = "Alex Johnson";
export const DEFAULT_USER_EMAIL = "alex@company.com";
export const DEFAULT_USER_AVATAR = "https://api.dicebear.com/7.x/avataaars/svg?seed=alex";

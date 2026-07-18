/**
 * Shared TypeScript types for the Fireflies.ai Clone.
 * These mirror the backend Pydantic schemas.
 */

// ---------------------------------------------------------------------------
// Core Domain Types
// ---------------------------------------------------------------------------

export type MeetingStatus = "processing" | "ready" | "failed";

export type MeetingSource = "zoom" | "google_meet" | "teams" | "upload" | "other";

export interface Participant {
  id: number;
  name: string;
  email?: string;
  is_host: boolean;
}

export interface MeetingListItem {
  id: number;
  title: string;
  date: string; // ISO 8601
  duration_seconds: number;
  status: MeetingStatus;
  source: MeetingSource;
  host_name?: string;
  participant_count: number;
  participants: Participant[];
  has_transcript?: boolean;
}

export interface Meeting extends MeetingListItem {
  audio_url?: string;
  created_at: string;
}

export interface TranscriptEntry {
  id: number;
  meeting_id: number;
  speaker_name: string;
  speaker_id?: number;
  text: string;
  start_time: number; // seconds
  end_time: number;
  sequence: number;
}

export interface Summary {
  id: number;
  meeting_id: number;
  overview: string;
  key_points: string[];
  decisions: string[];
  risks: string[];
  next_steps: string[];
  follow_up_questions: string[];
  created_at: string;
}

export interface ActionItem {
  id: number;
  meeting_id: number;
  text: string;
  assignee_name: string;
  assignee_id?: number;
  priority?: string;
  confidence?: number;
  due_date?: string; // YYYY-MM-DD
  is_completed: boolean;
  created_at: string;
}

export interface MeetingCreate {
  title: string;
  date: string;
  duration_seconds: number;
  source: MeetingSource;
  host_id: number;
  participants?: string[];
  transcript_text?: string;
}

export interface MeetingUpdate {
  title?: string;
  date?: string;
  duration_seconds?: number;
  source?: MeetingSource;
  status?: MeetingStatus;
  participants?: string[];
}

export interface ActionItemCreate {
  text: string;
  assignee_name: string;
  due_date?: string;
  is_completed?: boolean;
}

export interface ActionItemUpdateText {
  text?: string;
  assignee_name?: string;
  due_date?: string;
  is_completed?: boolean;
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export interface SearchResult {
  query: string;
  meetings: Array<{
    id: number;
    title: string;
    date: string;
    match_type: "title";
  }>;
  transcript_hits: Array<{
    meeting_id: number;
    speaker_name: string;
    text_snippet: string;
    start_time: number;
    match_type: "transcript";
  }>;
  semantic_hits?: Array<{
    meeting_id: number;
    type: string;
    speaker: string;
    text: string;
    score: number;
  }>;
  total: number;
}

// ---------------------------------------------------------------------------
// UI State Types
// ---------------------------------------------------------------------------

export type SortOption = "recency" | "date" | "duration" | "title";

export interface MeetingFilters {
  q?: string;
  sort: SortOption;
  source?: MeetingSource;
}

export type Theme = "dark" | "light" | "system";

// ---------------------------------------------------------------------------
// Sidebar Navigation
// ---------------------------------------------------------------------------

export interface NavItem {
  label: string;
  href: string;
  icon: string; // Lucide icon name
  badge?: string; // e.g. "Coming Soon"
  isActive?: boolean;
}

// ---------------------------------------------------------------------------
// API Response wrappers
// ---------------------------------------------------------------------------

export interface ApiError {
  detail: string;
  status: number;
}

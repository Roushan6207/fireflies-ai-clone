/**
 * Axios-based API client configured to talk to the FastAPI backend.
 * All API calls go through this module for centralized error handling.
 */

import axios, { AxiosInstance, AxiosError } from "axios";
import type {
  Meeting,
  MeetingListItem,
  TranscriptEntry,
  Summary,
  ActionItem,
  SearchResult,
  MeetingFilters,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const apiClient: AxiosInstance = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10_000,
});

// ---------------------------------------------------------------------------
// Response interceptor — uniform error handling
// ---------------------------------------------------------------------------

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const message =
      (error.response?.data as { detail?: string })?.detail ??
      error.message ??
      "An unknown error occurred";
    return Promise.reject(new Error(message));
  }
);

// ---------------------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------------------

export const meetingsApi = {
  list: async (filters?: Partial<MeetingFilters>): Promise<MeetingListItem[]> => {
    const params = new URLSearchParams();
    if (filters?.q) params.set("q", filters.q);
    if (filters?.sort) params.set("sort", filters.sort);
    if (filters?.source) params.set("source", filters.source);
    const { data } = await apiClient.get<MeetingListItem[]>(
      `/meetings?${params.toString()}`
    );
    return data;
  },

  get: async (id: number): Promise<Meeting> => {
    const { data } = await apiClient.get<Meeting>(`/meetings/${id}`);
    return data;
  },
};

// ---------------------------------------------------------------------------
// Transcripts
// ---------------------------------------------------------------------------

export const transcriptsApi = {
  get: async (meetingId: number): Promise<TranscriptEntry[]> => {
    const { data } = await apiClient.get<TranscriptEntry[]>(
      `/meetings/${meetingId}/transcript`
    );
    return data;
  },
};

// ---------------------------------------------------------------------------
// Summaries & Action Items
// ---------------------------------------------------------------------------

export const summariesApi = {
  get: async (meetingId: number): Promise<Summary> => {
    const { data } = await apiClient.get<Summary>(
      `/meetings/${meetingId}/summary`
    );
    return data;
  },

  getActionItems: async (meetingId: number): Promise<ActionItem[]> => {
    const { data } = await apiClient.get<ActionItem[]>(
      `/meetings/${meetingId}/action-items`
    );
    return data;
  },

  toggleActionItem: async (
    meetingId: number,
    itemId: number,
    isCompleted: boolean
  ): Promise<ActionItem> => {
    const { data } = await apiClient.patch<ActionItem>(
      `/meetings/${meetingId}/action-items/${itemId}`,
      { is_completed: isCompleted }
    );
    return data;
  },
};

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export const searchApi = {
  search: async (q: string): Promise<SearchResult> => {
    const { data } = await apiClient.get<SearchResult>(
      `/search?q=${encodeURIComponent(q)}`
    );
    return data;
  },
};

export default apiClient;

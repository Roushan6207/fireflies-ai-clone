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
  MeetingCreate,
  MeetingUpdate,
  ActionItemCreate,
  ActionItemUpdateText,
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
    let message = "An unknown error occurred";
    
    if (error.response?.data) {
      const data = error.response.data as Record<string, unknown>;
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail)) {
        // Handle FastAPI validation error arrays
        message = data.detail.map((err: { loc?: string[]; msg?: string }) => `${err.loc?.join('.')} ${err.msg}`).join(", ");
      } else if (typeof data.message === "string") {
        message = data.message;
      } else {
        message = JSON.stringify(data);
      }
    } else if (error.message) {
      message = error.message;
    }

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

  create: async (payload: MeetingCreate): Promise<Meeting> => {
    const { data } = await apiClient.post<Meeting>("/meetings", payload);
    return data;
  },

  update: async (id: number, payload: MeetingUpdate): Promise<Meeting> => {
    const { data } = await apiClient.put<Meeting>(`/meetings/${id}`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/meetings/${id}`);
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

  generateSummary: async (meetingId: number): Promise<Summary> => {
    const { data } = await apiClient.post<Summary>(
      `/meetings/${meetingId}/generate-summary`
    );
    return data;
  },

  getActionItems: async (meetingId: number): Promise<ActionItem[]> => {
    const { data } = await apiClient.get<ActionItem[]>(
      `/meetings/${meetingId}/action-items`
    );
    return data;
  },

  generateActionItems: async (meetingId: number): Promise<ActionItem[]> => {
    const { data } = await apiClient.post<ActionItem[]>(
      `/meetings/${meetingId}/generate-action-items`
    );
    return data;
  },

  toggleActionItem: async (
    meetingId: number,
    itemId: number,
    isCompleted: boolean
  ): Promise<ActionItem> => {
    const { data } = await apiClient.put<ActionItem>(
      `/meetings/${meetingId}/action-items/${itemId}`,
      { is_completed: isCompleted }
    );
    return data;
  },

  createActionItem: async (
    meetingId: number,
    payload: ActionItemCreate
  ): Promise<ActionItem> => {
    const { data } = await apiClient.post<ActionItem>(
      `/meetings/${meetingId}/action-items`,
      payload
    );
    return data;
  },

  updateActionItem: async (
    meetingId: number,
    itemId: number,
    payload: ActionItemUpdateText
  ): Promise<ActionItem> => {
    const { data } = await apiClient.put<ActionItem>(
      `/meetings/${meetingId}/action-items/${itemId}`,
      payload
    );
    return data;
  },

  deleteActionItem: async (
    meetingId: number,
    itemId: number
  ): Promise<void> => {
    await apiClient.delete(`/meetings/${meetingId}/action-items/${itemId}`);
  },
};

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export const chatApi = {
  askAi: async (meetingId: number, query: string): Promise<{ answer: string }> => {
    const { data } = await apiClient.post<{ answer: string }>(
      `/meetings/${meetingId}/chat`,
      { query }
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

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------

export const analyticsApi = {
  getGlobal: async (): Promise<unknown> => {
    const { data } = await apiClient.get<unknown>("/analytics/global");
    return data;
  }
};

export default apiClient;

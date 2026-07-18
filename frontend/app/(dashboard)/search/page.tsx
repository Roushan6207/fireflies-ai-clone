"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, Sparkles, Video, Calendar, Clock, History, X } from "lucide-react";
import { meetingsApi } from "@/lib/api";
import type { MeetingListItem } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

const SUGGESTIONS = [
  "action items from last week",
  "Q3 marketing decisions",
  "budget approval",
  "product roadmap",
  "hiring updates",
];

const RECENT_SEARCHES_KEY = "fireflies_recent_searches";
const MAX_RECENT = 5;

function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(query: string) {
  const recent = getRecentSearches().filter((s) => s !== query);
  recent.unshift(query);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
}

function SearchPageInner() {
  const searchParamsObj = useSearchParams();
  const initialQuery = searchParamsObj.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [results, setResults] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setRecentSearches(getRecentSearches()), 0);
    return () => clearTimeout(timer);
  }, []);

  const searchMeetings = useCallback(async (q: string) => {
    try {
      setLoading(true);
      const data = await meetingsApi.list({ q, sort: "recency" });
        if (data.length === 0) {
          toast.info("No matches found");
        }
        if (data.length === 0) {
          toast.info("No matches found");
        }
      setResults(data);
      saveRecentSearch(q);
      setRecentSearches(getRecentSearches());
    } catch {
      // silently fail â€” results stay empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeQuery) {
      const timer = setTimeout(() => searchMeetings(activeQuery), 0);
      return () => clearTimeout(timer);
    }
  }, [activeQuery, searchMeetings]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) setActiveQuery(query.trim());
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setActiveQuery(suggestion);
  };

  const clearRecentSearch = (term: string) => {
    const updated = recentSearches.filter((s) => s !== term);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    setRecentSearches(updated);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in pb-12 px-2 sm:px-0">
      {/* Hero Section */}
      <div className="text-center space-y-5 pt-8 sm:pt-10 pb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[12px] font-medium text-[var(--color-brand-purple)] shadow-sm animate-fade-up">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI-Powered Semantic Search</span>
        </div>
        <h1
          className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[var(--text-primary)] tracking-tight animate-fade-up"
          style={{ animationDelay: "100ms" }}
        >
          Find anything in your meetings
        </h1>
        <p
          className="text-[var(--text-secondary)] max-w-2xl mx-auto text-base sm:text-lg animate-fade-up"
          style={{ animationDelay: "200ms" }}
        >
          Search across transcripts, action items, summaries, and meeting metadata instantly.
        </p>

        <form
          onSubmit={handleSearch}
          className="max-w-3xl mx-auto relative group mt-6 sm:mt-8 animate-fade-up"
          style={{ animationDelay: "300ms" }}
        >
          <div className="absolute inset-0 bg-gradient-brand rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
          <div className="relative flex items-center bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] focus-within:border-[var(--interactive-primary)] rounded-2xl shadow-[var(--shadow-elevated)] overflow-hidden transition-all duration-300">
            <div className="pl-4 sm:pl-6 text-[var(--text-muted)] group-focus-within:text-[var(--interactive-primary)] transition-colors">
              <Search className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'What did we decide about Q3 marketing?'"
              aria-label="Search across meetings, transcripts, and summaries"
              className="w-full bg-transparent border-none outline-none focus:ring-0 focus:outline-none !shadow-none py-4 sm:py-5 pl-3 sm:pl-4 pr-4 sm:pr-6 text-base sm:text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <button
              type="submit"
              disabled={!query.trim()}
              className="mr-2 sm:mr-3 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-gradient-brand text-white font-bold text-sm sm:text-base tracking-wide shadow-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {activeQuery && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              Results for <span className="text-[var(--color-brand-purple)]">&ldquo;{activeQuery}&rdquo;</span>
            </h2>
            <span className="text-sm font-medium text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-3 py-1 rounded-full border border-[var(--border-subtle)] self-start sm:self-auto">
              {loading ? "Searching..." : `${results.length} matches`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-6 h-40">
                  <Skeleton className="h-6 w-1/3 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid gap-4 sm:gap-5">
              {results.map((meeting) => (
                <Link
                  key={meeting.id}
                  href={`/meetings/${meeting.id}`}
                  className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-primary)] rounded-2xl group"
                >
                  <div className="glass-card rounded-2xl bg-[var(--bg-card)] border border-[var(--border-default)] p-4 sm:p-6 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-brand)] transition-all duration-300 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-brand opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--interactive-secondary)] flex items-center justify-center border border-[var(--border-brand)] shrink-0">
                          <Video className="w-5 h-5 text-[var(--interactive-primary)]" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--color-brand-purple)] transition-colors truncate">
                            {meeting.title}
                          </h3>
                          <div className="flex items-center gap-3 mt-1 text-[12px] text-[var(--text-secondary)] font-medium flex-wrap">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              {format(parseISO(meeting.date), "MMM d, yyyy")}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {Math.floor(meeting.duration_seconds / 60)}m
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-gradient-to-r from-[var(--color-brand-purple)]/10 to-[var(--color-brand-pink)]/10 border border-[var(--border-brand)] self-start shrink-0">
                        <span className="text-[11px] font-bold text-[var(--text-brand)] uppercase tracking-wide">
                          High Match
                        </span>
                      </div>
                    </div>

                    <div className="bg-[var(--bg-elevated)] rounded-xl p-3 sm:p-4 border border-[var(--border-subtle)] relative">
                      <div className="absolute -left-2 top-4 w-1 h-6 bg-[var(--border-strong)] rounded-r-md hidden sm:block" />
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed italic">
                        &ldquo;...based on our discussion about{" "}
                        <mark className="bg-[var(--color-brand-purple)]/20 text-[var(--text-brand)] px-1 rounded-sm font-semibold not-italic shadow-sm">
                          {activeQuery}
                        </mark>
                        , we need to ensure that the integration timeline is met by the end of Q3...&rdquo;
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center glass-card bg-[var(--bg-elevated)] border-dashed border-2 border-[var(--border-strong)] rounded-3xl animate-scale-up">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center mb-6 border border-[var(--border-subtle)] shadow-inner">
                <Search className="w-8 h-8 sm:w-10 sm:h-10 text-[var(--text-muted)] opacity-50" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-2">No matches found</h3>
              <p className="text-[var(--text-secondary)] max-w-md text-sm sm:text-base px-4">
                We couldn&apos;t find any meetings matching &ldquo;{activeQuery}&rdquo;. Try different keywords or broader terms.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Empty State: Recent Searches + Suggestions */}
      {!activeQuery && (
        <div className="space-y-8 animate-fade-up" style={{ animationDelay: "400ms" }}>
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="max-w-3xl mx-auto">
              <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
                <History className="w-4 h-4" /> Recent Searches
              </h3>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => handleSuggestionClick(term)}
                    className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] hover:border-[var(--interactive-primary)] hover:text-[var(--text-primary)] transition-all"
                  >
                    <History className="w-3 h-3 opacity-50" />
                    {term}
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={`Remove ${term} from recent searches`}
                      onClick={(e) => {
                        e.stopPropagation();
                        clearRecentSearch(term);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.stopPropagation();
                          clearRecentSearch(term);
                        }
                      }}
                      className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3 text-[var(--text-muted)] hover:text-[var(--status-error)]" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          <div className="max-w-3xl mx-auto">
            <h3 className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Try searching for
            </h3>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] hover:border-[var(--interactive-primary)] hover:text-[var(--text-primary)] hover:-translate-y-0.5 transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-4 max-w-4xl mx-auto">
            {["Action Items", "Decisions", "Key Quotes"].map((topic, i) => (
              <button
                key={i}
                onClick={() => handleSuggestionClick(topic.toLowerCase())}
                className="glass-card glass-card-lift bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-6 text-center hover:border-[var(--interactive-primary)] transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-card)] flex items-center justify-center border border-[var(--border-subtle)] mb-4 shadow-sm group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5 text-[var(--color-brand-purple)]" />
                </div>
                <h4 className="font-semibold text-[var(--text-primary)] mb-1">Search {topic}</h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Find {topic.toLowerCase()} across all your past meetings instantly.
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto pt-20 text-center">
          <Skeleton className="h-12 w-64 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}

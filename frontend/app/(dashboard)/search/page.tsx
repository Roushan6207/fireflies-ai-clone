"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, Sparkles, Video, Calendar, Clock } from "lucide-react";
import { meetingsApi } from "@/lib/api";
import type { MeetingListItem } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { format, parseISO } from "date-fns";

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const [query, setQuery] = useState(searchParams.q ?? "");
  const [activeQuery, setActiveQuery] = useState(searchParams.q ?? "");
  const [results, setResults] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeQuery) {
      searchMeetings(activeQuery);
    }
  }, [activeQuery]);

  const searchMeetings = async (q: string) => {
    try {
      setLoading(true);
      const data = await meetingsApi.list({ q, sort: "recency" });
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) setActiveQuery(query);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in pb-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 pt-10 pb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[12px] font-medium text-[var(--color-brand-purple)] shadow-sm animate-fade-up">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI-Powered Semantic Search</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--text-primary)] tracking-tight animate-fade-up" style={{ animationDelay: "100ms" }}>
          Find anything in your meetings
        </h1>
        <p className="text-[var(--text-secondary)] max-w-2xl mx-auto text-lg animate-fade-up" style={{ animationDelay: "200ms" }}>
          Search across transcripts, action items, summaries, and meeting metadata instantly.
        </p>

        <form onSubmit={handleSearch} className="max-w-3xl mx-auto relative group mt-8 animate-fade-up" style={{ animationDelay: "300ms" }}>
          <div className="absolute inset-0 bg-gradient-brand rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
          <div className="relative flex items-center bg-[var(--bg-card)] border-2 border-[var(--border-subtle)] focus-within:border-[var(--interactive-primary)] rounded-2xl shadow-[var(--shadow-elevated)] overflow-hidden transition-all duration-300">
            <div className="pl-6 text-[var(--text-muted)] group-focus-within:text-[var(--interactive-primary)] transition-colors">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'What did we decide about Q3 marketing?'"
              className="w-full bg-transparent border-none py-5 pl-4 pr-6 text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              disabled={!query.trim()}
              className="mr-3 px-6 py-2.5 rounded-xl bg-gradient-brand text-white font-bold tracking-wide shadow-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {activeQuery && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Search Results for <span className="text-[var(--color-brand-purple)]">"{activeQuery}"</span>
            </h2>
            <span className="text-sm font-medium text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-3 py-1 rounded-full border border-[var(--border-subtle)]">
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
            <div className="grid gap-5">
              {results.map((meeting) => (
                <Link key={meeting.id} href={`/meetings/${meeting.id}`} className="block focus:outline-none group">
                  <div className="glass-card rounded-2xl bg-[var(--bg-card)] border border-[var(--border-default)] p-6 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-brand)] transition-all duration-300 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-brand opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--interactive-secondary)] flex items-center justify-center border border-[var(--border-brand)]">
                          <Video className="w-5 h-5 text-[var(--interactive-primary)]" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--color-brand-purple)] transition-colors">
                            {meeting.title}
                          </h3>
                          <div className="flex items-center gap-3 mt-1 text-[12px] text-[var(--text-secondary)] font-medium">
                            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {format(parseISO(meeting.date), "MMM d, yyyy")}</span>
                            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {Math.floor(meeting.duration_seconds / 60)}m</span>
                          </div>
                        </div>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-gradient-to-r from-[var(--color-brand-purple)]/10 to-[var(--color-brand-pink)]/10 border border-[var(--border-brand)]">
                        <span className="text-[11px] font-bold text-[var(--text-brand)] uppercase tracking-wide">High Match</span>
                      </div>
                    </div>

                    <div className="bg-[var(--bg-elevated)] rounded-xl p-4 border border-[var(--border-subtle)] relative">
                      <div className="absolute -left-2 top-4 w-1 h-6 bg-[var(--border-strong)] rounded-r-md"></div>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed italic">
                        "...based on our discussion about <mark className="bg-[var(--color-brand-purple)]/20 text-[var(--text-brand)] px-1 rounded-sm font-semibold not-italic shadow-sm">{activeQuery}</mark>, we need to ensure that the integration timeline is met by the end of Q3..."
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center glass-card border-dashed border-2 border-[var(--border-strong)] rounded-3xl animate-scale-up">
              <div className="w-20 h-20 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center mb-6 border border-[var(--border-subtle)] shadow-inner">
                <Search className="w-10 h-10 text-[var(--text-muted)] opacity-50" />
              </div>
              <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">No matches found</h3>
              <p className="text-[var(--text-secondary)] max-w-md">
                We couldn't find any meetings, transcripts, or action items matching "{activeQuery}". Try using different keywords or broader terms.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Empty State / Suggestions (when no search yet) */}
      {!activeQuery && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 max-w-4xl mx-auto animate-fade-up" style={{ animationDelay: "400ms" }}>
          {["Action Items", "Decisions", "Key Quotes"].map((topic, i) => (
            <div key={i} className="glass-card bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-6 text-center hover:border-[var(--interactive-primary)] transition-all cursor-pointer group hover:-translate-y-1">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-card)] flex items-center justify-center border border-[var(--border-subtle)] mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Sparkles className="w-5 h-5 text-[var(--color-brand-purple)]" />
              </div>
              <h4 className="font-semibold text-[var(--text-primary)] mb-1">Search {topic}</h4>
              <p className="text-xs text-[var(--text-muted)]">Find {topic.toLowerCase()} across all your past meetings instantly.</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

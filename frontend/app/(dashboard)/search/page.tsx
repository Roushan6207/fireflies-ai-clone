import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search",
  description: "Search across all your meetings and transcripts.",
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q ?? "";

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Search</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Search across meetings, transcripts, and summaries
        </p>
      </div>

      {query ? (
        <div className="glass-card p-6">
          <p className="text-[var(--text-secondary)]">
            Searching for:{" "}
            <span className="text-[var(--text-primary)] font-medium">
              &quot;{query}&quot;
            </span>
          </p>
          <p className="text-sm text-[var(--text-muted)] mt-2">
            Full search results in Phase 2 →
          </p>
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-[var(--text-secondary)]">
            Type in the search bar above to search across all your meetings.
          </p>
        </div>
      )}
    </div>
  );
}

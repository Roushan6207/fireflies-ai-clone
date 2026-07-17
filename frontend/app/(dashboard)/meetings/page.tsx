import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meetings",
  description: "Browse and search your meeting library.",
};

/**
 * Meetings library page — Phase 1 placeholder.
 * Full implementation in Phase 2.
 */
export default function MeetingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            My Meetings
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            All your recorded meetings in one place
          </p>
        </div>
        <button
          id="upload-meeting-btn"
          className={[
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium",
            "bg-[var(--interactive-primary)] text-white",
            "hover:bg-[var(--interactive-primary-hover)]",
            "transition-colors duration-150",
          ].join(" ")}
        >
          + Upload Meeting
        </button>
      </div>

      {/* Placeholder card grid */}
      <div className="grid gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="glass-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0 space-y-2">
                <div className="h-5 skeleton w-3/5 rounded" />
                <div className="h-4 skeleton w-2/5 rounded" />
              </div>
              <div className="h-6 skeleton w-20 rounded-full" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-3 skeleton w-16 rounded" />
              <div className="h-3 skeleton w-24 rounded" />
              <div className="h-3 skeleton w-20 rounded" />
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-sm text-[var(--text-muted)] pt-4">
        Full meeting library loads in Phase 2 →
      </p>
    </div>
  );
}

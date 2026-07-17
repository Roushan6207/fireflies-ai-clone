import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meeting Detail",
  description: "View transcript, summary, and action items for this meeting.",
};

/**
 * Meeting detail page — Phase 1 placeholder.
 * Full transcript view implemented in Phase 2.
 */
export default function MeetingDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="h-7 skeleton w-96 rounded mb-2" />
        <div className="h-4 skeleton w-48 rounded" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transcript placeholder */}
        <div className="lg:col-span-2 glass-card p-6 space-y-4">
          <h3 className="font-semibold text-[var(--text-primary)]">Transcript</h3>
          {[...Array(8)].map((_, i) => (
            <div key={i} className="transcript-entry">
              <div className="space-y-1">
                <div className="h-3 skeleton w-16 rounded" />
                <div className="h-2 skeleton w-10 rounded" />
              </div>
              <div className="space-y-1.5">
                <div className="h-3 skeleton w-full rounded" />
                <div className="h-3 skeleton w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* Summary sidebar placeholder */}
        <div className="space-y-4">
          <div className="glass-card p-5 space-y-3">
            <h3 className="font-semibold text-[var(--text-primary)]">Summary</h3>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-3 skeleton w-full rounded" />
            ))}
          </div>
          <div className="glass-card p-5 space-y-3">
            <h3 className="font-semibold text-[var(--text-primary)]">Action Items</h3>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="h-4 w-4 skeleton rounded" />
                <div className="h-3 skeleton flex-1 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-center text-sm text-[var(--text-muted)]">
        Meeting ID: {params.id} — Full detail view in Phase 2 →
      </p>
    </div>
  );
}

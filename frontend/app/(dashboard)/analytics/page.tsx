import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analytics",
  description: "View meeting analytics and insights.",
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Analytics</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Meeting insights and trends
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {["Total Meetings", "Hours Recorded", "Action Items", "Participants"].map((label, i) => (
          <div key={label} className="glass-card p-5">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2">{label}</p>
            <div className="h-8 skeleton w-16 rounded" />
          </div>
        ))}
      </div>

      <div className="glass-card p-6 text-center h-64 flex flex-col items-center justify-center">
        <div className="text-4xl mb-4">📊</div>
        <p className="text-[var(--text-secondary)]">Charts and analytics coming in Phase 2</p>
      </div>
    </div>
  );
}

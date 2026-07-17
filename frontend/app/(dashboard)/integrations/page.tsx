import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Integrations",
  description: "Connect your meeting platforms and tools.",
};

const INTEGRATIONS = [
  { name: "Zoom",        icon: "🎥", desc: "Auto-join and record Zoom meetings",    coming: true },
  { name: "Google Meet", icon: "📹", desc: "Record and transcribe Google Meet calls", coming: true },
  { name: "MS Teams",    icon: "💬", desc: "Integrate with Microsoft Teams meetings",  coming: true },
  { name: "Slack",       icon: "⚡",  desc: "Get meeting summaries in Slack channels", coming: true },
  { name: "Notion",      icon: "📝", desc: "Export notes and action items to Notion", coming: true },
  { name: "Salesforce",  icon: "☁️",  desc: "Sync action items with Salesforce CRM",  coming: true },
];

export default function IntegrationsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Integrations</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Connect Fireflies with your favorite tools
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {INTEGRATIONS.map((integration) => (
          <div key={integration.name} className="glass-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{integration.icon}</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {integration.name}
                </span>
              </div>
              {integration.coming && (
                <span className="badge-coming-soon">Coming Soon</span>
              )}
            </div>
            <p className="text-sm text-[var(--text-secondary)]">{integration.desc}</p>
            <button
              disabled
              className="mt-auto text-sm px-4 py-2 rounded-lg border border-[var(--border-default)] text-[var(--text-muted)] cursor-not-allowed"
            >
              Connect
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

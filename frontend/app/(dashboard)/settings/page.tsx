import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your account and preferences.",
};

const SETTINGS_SECTIONS = [
  {
    title: "Profile",
    items: ["Display Name", "Email Address", "Profile Picture", "Time Zone"],
  },
  {
    title: "Notifications",
    items: ["Email Notifications", "In-App Alerts", "Weekly Digest", "Meeting Reminders"],
  },
  {
    title: "Privacy",
    items: ["Data Retention", "Sharing Permissions", "Export Data", "Delete Account"],
  },
];

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Manage your account and preferences
        </p>
      </div>

      {SETTINGS_SECTIONS.map((section) => (
        <div key={section.title} className="glass-card overflow-hidden">
          <div className="px-5 py-3 border-b border-[var(--border-default)]">
            <h3 className="font-semibold text-[var(--text-primary)]">{section.title}</h3>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {section.items.map((item) => (
              <div
                key={item}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-card-hover)] transition-colors"
              >
                <span className="text-sm text-[var(--text-secondary)]">{item}</span>
                <span className="text-xs text-[var(--text-muted)]">Phase 2 →</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Download,
  Globe2,
  Keyboard,
  LockKeyhole,
  Monitor,
  Shield,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { DEFAULT_USER_NAME, DEFAULT_USER_EMAIL } from "@/lib/constants";

type ToggleProps = { enabled: boolean; onChange: () => void; label: string; description: string };

function Toggle({ enabled, onChange, label, description }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">{label}</p>
        <p className="mt-1 text-[13px] text-[var(--text-secondary)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--interactive-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-card)] ${
          enabled ? "bg-[var(--interactive-primary)]" : "bg-[var(--border-strong)]"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-card overflow-hidden">
      <div className="flex gap-3 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--interactive-secondary)] text-[var(--text-brand)]">
          <Icon size={17} />
        </div>
        <div>
          <h2 className="text-[15px] font-bold">{title}</h2>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">{description}</p>
        </div>
      </div>
      <div className="divide-y divide-[var(--border-subtle)] px-5 sm:px-6">
        {children}
      </div>
    </section>
  );
}

const KEYBOARD_SHORTCUTS = [
  { description: "Search meetings", keys: ["⌘", "K"] },
  { description: "New meeting", keys: ["⌘", "N"] },
  { description: "Toggle sidebar", keys: ["⌘", "B"] },
  { description: "Switch theme", keys: ["⌘", "D"] },
  { description: "Go to settings", keys: ["⌘", ","] },
];

export default function SettingsPage() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--text-brand)]">
          Account
        </p>
        <h1 className="mt-2 text-3xl font-extrabold">Settings</h1>
        <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
          Manage your profile, notification preferences, and workspace privacy.
        </p>
      </div>

      {/* Profile */}
      <Section icon={UserRound} title="Profile" description="Details visible to people you meet with.">
        <div className="grid gap-4 py-5 sm:grid-cols-2">
          <label className="text-sm font-semibold text-[var(--text-primary)]">
            Display name
            <input
              defaultValue={DEFAULT_USER_NAME}
              className="mt-2 h-10 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm font-normal outline-none transition focus:border-[var(--interactive-primary)] focus:ring-2 focus:ring-[var(--interactive-secondary)]"
            />
          </label>
          <label className="text-sm font-semibold text-[var(--text-primary)]">
            Email address
            <input
              defaultValue={DEFAULT_USER_EMAIL}
              type="email"
              className="mt-2 h-10 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] px-3 text-sm font-normal outline-none transition focus:border-[var(--interactive-primary)] focus:ring-2 focus:ring-[var(--interactive-secondary)]"
            />
          </label>
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--interactive-secondary)] text-xs font-bold text-[var(--text-brand)]">
              AJ
            </div>
            <div>
              <p className="text-sm font-semibold">Profile picture</p>
              <p className="text-[13px] text-[var(--text-secondary)]">PNG or JPG, up to 5 MB.</p>
            </div>
          </div>
          <button className="rounded-lg border border-[var(--border-default)] px-3 py-2 text-[13px] font-semibold hover:bg-[var(--bg-card-hover)]">
            Change
          </button>
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications" description="Choose what requires your attention.">
        <Toggle
          enabled={emailNotifications}
          onChange={() => setEmailNotifications(!emailNotifications)}
          label="Email notifications"
          description="Receive an email when a recording and summary are ready."
        />
        <Toggle
          enabled={inAppAlerts}
          onChange={() => setInAppAlerts(!inAppAlerts)}
          label="In-app alerts"
          description="See updates and mentions inside your workspace."
        />
        <Toggle
          enabled={weeklyDigest}
          onChange={() => setWeeklyDigest(!weeklyDigest)}
          label="Weekly digest"
          description="Get a short recap of your meeting activity each Monday."
        />
      </Section>

      {/* Workspace preferences */}
      <Section icon={Globe2} title="Workspace preferences" description="Set defaults for your experience.">
        <div className="flex items-center justify-between gap-5 py-4">
          <div>
            <p className="text-sm font-semibold">Time zone</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Used for dates and meeting reminders.
            </p>
          </div>
          <button className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-input)] px-3 py-2 text-[13px] font-medium">
            Asia/Kolkata <ChevronDown size={14} />
          </button>
        </div>
        <div className="flex items-center justify-between gap-5 py-4">
          <div>
            <p className="text-sm font-semibold">Appearance</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Theme can also be changed in the top toolbar.
            </p>
          </div>
          <Monitor size={18} className="text-[var(--text-muted)]" />
        </div>
      </Section>

      {/* Privacy & data */}
      <Section icon={LockKeyhole} title="Privacy & data" description="Control your data and exports.">
        <button className="flex w-full items-center justify-between py-4 text-left">
          <span>
            <span className="block text-sm font-semibold">Export your data</span>
            <span className="mt-1 block text-[13px] text-[var(--text-secondary)]">
              Download a copy of your meetings and notes.
            </span>
          </span>
          <Download size={17} className="text-[var(--text-brand)]" />
        </button>
        <button className="flex w-full items-center justify-between py-4 text-left">
          <span>
            <span className="block text-sm font-semibold">Sharing permissions</span>
            <span className="mt-1 block text-[13px] text-[var(--text-secondary)]">
              Manage workspace access and shared meeting defaults.
            </span>
          </span>
          <ChevronRight size={17} className="text-[var(--text-muted)]" />
        </button>
      </Section>

      {/* Security */}
      <Section icon={Shield} title="Security" description="Protect your account and manage access.">
        <Toggle
          enabled={twoFactorAuth}
          onChange={() => setTwoFactorAuth(!twoFactorAuth)}
          label="Two-factor authentication"
          description="Add an extra layer of security."
        />
        <button className="flex w-full items-center justify-between py-4 text-left">
          <span>
            <span className="block text-sm font-semibold">Active sessions</span>
            <span className="mt-1 block text-[13px] text-[var(--text-secondary)]">
              Manage devices.
            </span>
          </span>
          <ChevronRight size={17} className="text-[var(--text-muted)]" />
        </button>
        <button className="flex w-full items-center justify-between py-4 text-left">
          <span>
            <span className="block text-sm font-semibold">Change password</span>
            <span className="mt-1 block text-[13px] text-[var(--text-secondary)]">
              Update your password.
            </span>
          </span>
          <ChevronRight size={17} className="text-[var(--text-muted)]" />
        </button>
      </Section>

      {/* Keyboard Shortcuts */}
      <Section icon={Keyboard} title="Keyboard shortcuts" description="Quick actions to speed up your workflow.">
        <div className="grid gap-0 py-2">
          {KEYBOARD_SHORTCUTS.map((shortcut) => (
            <div
              key={shortcut.description}
              className="flex items-center justify-between py-3"
            >
              <span className="text-sm text-[var(--text-primary)]">
                {shortcut.description}
              </span>
              <span className="flex items-center gap-1.5">
                {shortcut.keys.map((key) => (
                  <kbd
                    key={key}
                    className="px-2 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[12px] font-mono font-bold text-[var(--text-secondary)] shadow-sm"
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* Footer */}
      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <ShieldCheck size={14} /> Changes are saved automatically in this demo workspace.
      </div>
    </div>
  );
}

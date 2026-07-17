"use client";

import { Sparkles, CheckCircle2, ListMinus, FileText } from "lucide-react";
import type { Summary } from "@/types";

export function SummaryPanel({ summary }: { summary: Summary }) {
  if (!summary) return null;

  return (
    <div className="glass-card flex flex-col overflow-hidden bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-sm">
      <div className="p-4 border-b border-[var(--border-subtle)] flex items-center gap-2 bg-[var(--bg-elevated)]">
        <Sparkles className="w-4 h-4 text-[var(--interactive-primary)]" />
        <h3 className="font-semibold text-[var(--text-primary)] text-sm">AI Summary</h3>
      </div>
      
      <div className="p-5 space-y-6">
        {/* Overview */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-[var(--text-muted)]" />
            <h4 className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Overview</h4>
          </div>
          <div className="p-4 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)] shadow-inner">
            <p className="text-[13px] leading-relaxed text-[var(--text-primary)]">
              {summary.overview}
            </p>
          </div>
        </div>

        {/* Key Points */}
        {summary.key_points && summary.key_points.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-3 text-[var(--color-brand-purple)]">
              <ListMinus className="w-4 h-4" />
              <h4 className="text-[11px] font-bold uppercase tracking-wider">Key Points</h4>
            </div>
            <ul className="space-y-2">
              {summary.key_points.map((point, i) => (
                <li key={i} className="flex gap-3 text-[13px] text-[var(--text-primary)] leading-relaxed group p-2.5 rounded-lg hover:bg-[var(--bg-elevated)] border border-transparent hover:border-[var(--border-subtle)] transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-purple)]/50 group-hover:bg-[var(--color-brand-purple)] mt-1.5 flex-shrink-0 transition-colors shadow-[0_0_8px_rgba(156,39,176,0.3)]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Decisions */}
        {summary.decisions && summary.decisions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-3 text-[var(--color-brand-pink)]">
              <CheckCircle2 className="w-4 h-4" />
              <h4 className="text-[11px] font-bold uppercase tracking-wider">Decisions</h4>
            </div>
            <ul className="space-y-2">
              {summary.decisions.map((decision, i) => (
                <li key={i} className="flex gap-3 text-[13px] text-[var(--text-primary)] leading-relaxed group p-2.5 rounded-lg hover:bg-[var(--bg-elevated)] border border-transparent hover:border-[var(--border-subtle)] transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-pink)]/50 group-hover:bg-[var(--color-brand-pink)] mt-1.5 flex-shrink-0 transition-colors shadow-[0_0_8px_rgba(255,51,102,0.3)]" />
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

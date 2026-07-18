"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, ListMinus, FileText, ChevronDown, ChevronRight, AlertTriangle, HelpCircle } from "lucide-react";
import type { Summary } from "@/types";

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  colorClass?: string;
}

function SummarySection({ title, icon, children, defaultExpanded = true, colorClass = "text-[var(--text-primary)]" }: SectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm transition-all duration-200 hover:border-[var(--border-strong)] group">
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-3.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] transition-colors focus:outline-none"
      >
        <div className={`flex items-center gap-2.5 ${colorClass}`}>
          {icon}
          <h4 className="text-[12px] font-bold uppercase tracking-wider">{title}</h4>
        </div>
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]" />
        )}
      </button>
      
      {expanded && (
        <div className="p-4 border-t border-[var(--border-subtle)] animate-fade-in bg-[var(--bg-card)]">
          {children}
        </div>
      )}
    </div>
  );
}

export function SummaryPanel({ summary }: { summary: Summary }) {
  if (!summary) return (
    <div className="glass-card flex flex-col h-full bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-sm">
      <div className="p-4 border-b border-[var(--border-subtle)] flex items-center gap-2 bg-[var(--surface-sunken)]">
        <div className="w-6 h-6 rounded-md bg-[var(--interactive-secondary)] flex items-center justify-center border border-[var(--border-brand)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand-purple)] opacity-50" />
        </div>
        <h3 className="font-bold text-[var(--text-primary)] text-[14px]">AI Intelligence</h3>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[var(--text-muted)] min-h-[200px]">
        <Sparkles className="w-8 h-8 mb-3 opacity-20" />
        <p className="text-sm font-medium">Summary generation pending</p>
        <p className="text-xs mt-1 opacity-70">AI is processing the transcript to generate insights.</p>
      </div>
    </div>
  );

  return (
    <div className="glass-card flex flex-col overflow-hidden bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-sm hover:border-[var(--border-strong)] transition-all">
      <div className="p-4 border-b border-[var(--border-subtle)] flex items-center gap-2 bg-[var(--surface-sunken)]">
        <div className="w-6 h-6 rounded-md bg-[var(--interactive-secondary)] flex items-center justify-center border border-[var(--border-brand)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand-purple)]" />
        </div>
        <h3 className="font-bold text-[var(--text-primary)] text-[14px]">AI Intelligence</h3>
      </div>
      
      <div className="p-4 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
        {/* Overview */}
        <SummarySection 
          title="Overview" 
          icon={<FileText className="w-4 h-4" />} 
          colorClass="text-[var(--text-secondary)]"
        >
          <p className="text-[14px] leading-relaxed text-[var(--text-primary)]">
            {summary.overview}
          </p>
        </SummarySection>

        {/* Key Points */}
        {summary.key_points && summary.key_points.length > 0 && (
          <SummarySection 
            title="Key Points" 
            icon={<ListMinus className="w-4 h-4" />} 
            colorClass="text-[var(--color-brand-purple)]"
          >
            <ul className="space-y-3">
              {summary.key_points.map((point, i) => (
                <li key={i} className="flex gap-3 text-[14px] text-[var(--text-primary)] leading-relaxed group items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-purple)] mt-2 flex-shrink-0 shadow-[0_0_8px_rgba(156,39,176,0.5)]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </SummarySection>
        )}

        {/* Decisions */}
        {summary.decisions && summary.decisions.length > 0 && (
          <SummarySection 
            title="Decisions" 
            icon={<CheckCircle2 className="w-4 h-4" />} 
            colorClass="text-[var(--color-brand-pink)]"
          >
            <ul className="space-y-3">
              {summary.decisions.map((decision, i) => (
                <li key={i} className="flex gap-3 text-[14px] text-[var(--text-primary)] leading-relaxed group items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-pink)] mt-2 flex-shrink-0 shadow-[0_0_8px_rgba(255,51,102,0.5)]" />
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </SummarySection>
        )}

        {/* Risks */}
        {summary.risks && summary.risks.length > 0 && (
          <SummarySection 
            title="Risks & Blockers" 
            icon={<AlertTriangle className="w-4 h-4" />} 
            colorClass="text-[var(--status-error)]"
            defaultExpanded={false}
          >
            <ul className="space-y-3">
              {summary.risks.map((risk, i) => (
                <li key={i} className="flex gap-3 text-[14px] text-[var(--text-primary)] leading-relaxed group items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-error)] mt-2 flex-shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </SummarySection>
        )}

        {/* Next Steps */}
        {summary.next_steps && summary.next_steps.length > 0 && (
          <SummarySection 
            title="Next Steps" 
            icon={<ListMinus className="w-4 h-4" />} 
            colorClass="text-[var(--color-brand-blue)]"
            defaultExpanded={false}
          >
            <ul className="space-y-3">
              {summary.next_steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-[14px] text-[var(--text-primary)] leading-relaxed group items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-blue)] mt-2 flex-shrink-0 shadow-[0_0_8px_rgba(76,81,191,0.5)]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </SummarySection>
        )}

        {/* Follow Up Questions */}
        {summary.follow_up_questions && summary.follow_up_questions.length > 0 && (
          <SummarySection 
            title="Follow-up Questions" 
            icon={<HelpCircle className="w-4 h-4" />} 
            colorClass="text-[var(--status-warning)]"
            defaultExpanded={false}
          >
            <ul className="space-y-3">
              {summary.follow_up_questions.map((q, i) => (
                <li key={i} className="flex gap-3 text-[14px] text-[var(--text-primary)] leading-relaxed group items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] mt-2 flex-shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </SummarySection>
        )}
      </div>
    </div>
  );
}

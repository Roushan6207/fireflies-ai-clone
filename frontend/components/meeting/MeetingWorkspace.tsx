"use client";

import { useState } from "react";
import { ArrowLeft, Mic, Users, Sparkles } from "lucide-react";
import Link from "next/link";

import { useMeetingData } from "@/hooks/useMeetingData";
import { MediaPlayer } from "./MediaPlayer";
import { TranscriptPanel } from "./TranscriptPanel";
import { SummaryPanel } from "./SummaryPanel";
import { ActionItemsPanel } from "./ActionItemsPanel";

import { Skeleton } from "@/components/ui/skeleton";
import { summariesApi } from "@/lib/api";
import { toast } from "sonner";
import { ChatPanel } from "./ChatPanel";

interface MeetingWorkspaceProps {
  meetingId: number;
}

export function MeetingWorkspace({ meetingId }: MeetingWorkspaceProps) {
  const { meeting, transcript, summary, setSummary, actionItems, loading } = useMeetingData(meetingId);

  // Player Sync State
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // AI Chat State
  const [showChat, setShowChat] = useState(false);

  const [generatingSummary, setGeneratingSummary] = useState(false);

  const handleGenerateSummary = async () => {
    try {
      setGeneratingSummary(true);
      const newSummary = await summariesApi.generateSummary(meetingId);
      setSummary(newSummary);
      toast.success("AI Summary generated successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate AI summary.";
      toast.error(msg);
    } finally {
      setGeneratingSummary(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header Skeleton */}
        <div className="flex items-center gap-4">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="w-64 h-8" />
            <Skeleton className="w-40 h-4" />
          </div>
        </div>
        
        {/* Workspace Layout Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-[500px] rounded-xl" />
          </div>
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Meeting not found</h2>
        <Link href="/meetings" className="text-[var(--brand-primary)] hover:underline mt-2 inline-block">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const handleSeek = (time: number) => {
    setCurrentTime(time);
    setIsPlaying(true); // Auto-play on seek for better UX
  };

  return (
    <div className="space-y-6 animate-fade-in w-full min-h-[calc(100vh-var(--navbar-height)-2rem)] lg:h-[calc(100vh-var(--navbar-height)-2rem)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 shrink-0 px-2 py-2">
        <div className="flex items-center gap-4">
          <Link
            href="/meetings"
            className="p-2 rounded-full hover:bg-[var(--surface-sunken)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-sm hover:shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {meeting.title}
            </h1>
            <div className="flex items-center gap-3 mt-1.5 text-sm">
              <span className="text-[var(--text-muted)] font-medium">
                {new Date(meeting.date).toLocaleDateString("en-US", {
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--text-muted)] opacity-50" />
              <span className="px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-[11px] font-bold uppercase tracking-wider">
                {meeting.source.replace("_", " ")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowChat(!showChat)}
            disabled={meeting.has_transcript === false}
            title={meeting.has_transcript === false ? "AI features require a transcript" : ""}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
              meeting.has_transcript === false
                ? "bg-[var(--bg-elevated)] text-[var(--text-muted)] cursor-not-allowed border border-[var(--border-subtle)]"
                : "bg-[var(--interactive-secondary)] border border-[var(--border-brand)] text-[var(--text-brand)] hover:bg-[var(--interactive-primary)] hover:text-white shadow-[var(--shadow-brand)] hover:scale-105"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask AI</span>
          </button>
          
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/meetings/${meeting.id}/export?format=md`}
            download
            className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-default)] hover:border-[var(--border-strong)] rounded-full text-sm font-medium text-[var(--text-primary)] transition-all shadow-sm hover:shadow-md"
          >
            Export
          </a>
        </div>
      </div>

      {/* Main Workspace Layout - 3 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 lg:min-h-0">
        
        {/* Left Column: Transcript (4 cols) */}
        <div className="lg:col-span-4 lg:order-1 flex flex-col h-[500px] lg:h-full bg-[var(--bg-card)] rounded-2xl border border-[var(--border-default)] shadow-sm overflow-hidden transition-all hover:border-[var(--border-strong)] relative">
          {transcript && transcript.length > 0 ? (
            <TranscriptPanel
              transcript={transcript}
              currentTime={currentTime}
              onSeek={handleSeek}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] text-sm p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center border border-[var(--border-subtle)] shadow-inner">
                <Mic className="w-5 h-5 opacity-50" />
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">No Transcript</p>
                <p className="text-xs mt-1">Transcription is not available for this meeting.</p>
              </div>
            </div>
          )}
        </div>

        {/* Center Column: Player & Participants (5 cols) */}
        <div className="md:col-span-2 md:order-1 lg:col-span-5 lg:order-2 flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
          <MediaPlayer
            durationSeconds={meeting.duration_seconds}
            currentTime={currentTime}
            isPlaying={isPlaying}
            onTimeUpdate={setCurrentTime}
            onPlayPause={setIsPlaying}
          />

          {/* Premium Participants Panel */}
          <div className="glass-card flex flex-col overflow-hidden bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-sm">
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center gap-2 bg-[var(--surface-sunken)]">
              <Users className="w-4 h-4 text-[var(--interactive-primary)]" />
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Participants</h3>
              <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                {meeting.participants ? meeting.participants.length : 0}
              </span>
            </div>
            <div className="p-5">
              {meeting.participants && meeting.participants.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {meeting.participants.map((p) => (
                    <div key={p.id} className="group flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--interactive-secondary)] hover:shadow-sm transition-all duration-200">
                      <div className="w-10 h-10 rounded-full bg-[var(--interactive-secondary)] text-[var(--interactive-primary)] flex items-center justify-center font-bold text-sm shadow-inner group-hover:scale-105 transition-transform">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{p.name}</p>
                        {p.email && <p className="text-xs text-[var(--text-muted)] truncate">{p.email}</p>}
                      </div>
                      {p.is_host && (
                        <div className="px-2 py-1 rounded-md bg-[var(--interactive-secondary)] border border-[var(--border-brand)]">
                          <span className="text-[9px] uppercase font-bold text-[var(--interactive-primary)] tracking-wider">Host</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-[var(--text-muted)] space-y-2">
                  <Users className="w-8 h-8 opacity-20" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">No Participants</p>
                  <p className="text-xs">No participants were recorded.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis (3 cols) */}
        <div className="md:col-span-1 md:order-3 lg:col-span-3 lg:order-3 flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
          {meeting.has_transcript === false ? (
            <div className="glass-card flex flex-col items-center justify-center p-8 text-center border-dashed border-[var(--border-strong)] rounded-2xl h-64 bg-[var(--bg-card)] opacity-80">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">No Transcript Available</h3>
              <p className="text-[13px] text-[var(--text-muted)] max-w-[220px]">AI Intelligence features require a transcript to generate insights and action items.</p>
            </div>
          ) : summary ? (
            <SummaryPanel summary={summary} />
          ) : (
            <div className="glass-card flex flex-col items-center justify-center p-8 text-center border-dashed border-[var(--border-strong)] rounded-2xl h-64 bg-[var(--bg-card)]">
              <div className="w-12 h-12 rounded-full bg-[var(--color-brand-purple)]/10 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-[var(--color-brand-purple)]" />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">AI Summary</h3>
              <p className="text-sm text-[var(--text-muted)] mb-6 max-w-[200px]">Unlock insights, decisions, and risks instantly.</p>
              
              <button 
                onClick={handleGenerateSummary}
                disabled={generatingSummary}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-brand text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {generatingSummary ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate AI Summary</span>
                  </>
                )}
              </button>
            </div>
          )}
          
          {meeting.has_transcript !== false && (
            <ActionItemsPanel meetingId={meeting.id} initialItems={actionItems} />
          )}
        </div>
      </div>

      {showChat && (
        <ChatPanel meetingId={meeting.id} onClose={() => setShowChat(false)} />
      )}
    </div>
  );
}

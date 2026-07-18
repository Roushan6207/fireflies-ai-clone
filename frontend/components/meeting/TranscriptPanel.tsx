"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { TranscriptEntry } from "@/types";
import { SPEAKER_COLORS } from "@/lib/constants";

interface TranscriptPanelProps {
  transcript: TranscriptEntry[];
  currentTime: number;
  onSeek: (time: number) => void;
}

export function TranscriptPanel({ transcript, currentTime, onSeek }: TranscriptPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const activeEntryRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to active entry when playback progresses
  useEffect(() => {
    if (activeEntryRef.current && containerRef.current) {
      const container = containerRef.current;
      const element = activeEntryRef.current;
      
      // Calculate position to center the element
      const elementTop = element.offsetTop;
      const elementHeight = element.offsetHeight;
      const containerHeight = container.clientHeight;
      
      const scrollTarget = elementTop - (containerHeight / 2) + (elementHeight / 2);
      
      container.scrollTo({
        top: Math.max(0, scrollTarget),
        behavior: "smooth"
      });
    }
  }, [currentTime]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getSpeakerColor = (name: string) => {
    return SPEAKER_COLORS[name] || "bg-gray-500 text-white";
  };

  const filteredTranscript = transcript.filter(entry => 
    searchQuery === "" || entry.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[var(--bg-card)]">
      <div className="p-3 border-b border-[var(--border-default)] flex flex-col gap-2 sticky top-0 z-10 bg-[var(--bg-card)]">
        <h3 className="font-semibold text-[var(--text-primary)] text-sm px-1">Transcript</h3>
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search transcript..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-full pl-8 pr-3 py-1.5 text-[13px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--interactive-primary)] transition-colors"
          />
        </div>
      </div>

      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar scroll-smooth"
      >
        {filteredTranscript.map((entry) => {
          const isActive = currentTime >= entry.start_time && currentTime < entry.end_time;
          const isPast = currentTime > entry.end_time;
          
          return (
            <div
              key={entry.id}
              ref={isActive ? activeEntryRef : null}
              onClick={() => onSeek(entry.start_time)}
              className={`group relative flex gap-3 cursor-pointer transition-all duration-300 p-2.5 rounded-lg border border-transparent
                ${isActive ? 'bg-[var(--interactive-secondary)] border-[var(--border-brand)] shadow-sm' : 'hover:bg-[var(--bg-card-hover)]'}
              `}
            >
              {/* Active Indicator Line */}
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--interactive-primary)] rounded-l-lg" />
              )}
              
              <div className="flex-shrink-0 pt-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm transition-transform ${isActive ? 'scale-110 ring-2 ring-[var(--interactive-primary)] ring-offset-2 ring-offset-[var(--bg-card)]' : ''} ${getSpeakerColor(entry.speaker_name).split(' ')[0]}`}>
                  {entry.speaker_name.charAt(0).toUpperCase()}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1.5 px-1">
                  <span className="text-[13px] font-bold text-[var(--text-primary)]">
                    {entry.speaker_name}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${isActive ? 'bg-[var(--interactive-primary)] text-white border-[var(--interactive-primary)] shadow-[var(--shadow-brand)]' : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)] group-hover:border-[var(--border-strong)] transition-colors'}`}>
                    {formatTime(entry.start_time)}
                  </span>
                </div>
                <div className={`relative px-4 py-3 rounded-[20px] rounded-tl-sm transition-colors duration-200 border shadow-sm ${
                  isActive ? 'bg-[var(--interactive-primary)]/10 border-[var(--interactive-primary)]/30 text-[var(--text-primary)] font-medium' : 
                  isPast ? 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]' : 'bg-[var(--bg-elevated)] border-transparent text-[var(--text-muted)]'
                }`}>
                  <p className="text-[14px] leading-relaxed">
                    {/* Simple text highlighting for search */}
                    {searchQuery ? (
                      (() => {
                        const regex = new RegExp(`(${searchQuery})`, "gi");
                        const parts = entry.text.split(regex);
                        return (
                          <span>
                            {parts.map((part, i) => 
                              part.toLowerCase() === searchQuery.toLowerCase() ? 
                              <mark key={i} className="bg-[var(--color-brand-purple)]/20 text-[var(--text-brand)] rounded-sm px-1 py-0.5 font-bold shadow-sm">{part}</mark> : 
                              part
                            )}
                          </span>
                        );
                      })()
                    ) : (
                      entry.text
                    )}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {transcript.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-[var(--text-muted)] h-full">
            <Search className="w-8 h-8 mb-3 opacity-20" />
            <p className="text-sm font-medium">No transcript available</p>
            <p className="text-xs mt-1 opacity-70">Transcript is still generating or not available for this meeting.</p>
          </div>
        ) : filteredTranscript.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-[var(--text-muted)] h-full">
            <Search className="w-8 h-8 mb-3 opacity-20" />
            <p className="text-sm font-medium">No matches found for &quot;{searchQuery}&quot;</p>
            <p className="text-xs mt-1 opacity-70">Try a different keyword</p>
          </div>
        )}
      </div>
    </div>
  );
}

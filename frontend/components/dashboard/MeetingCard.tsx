"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Clock, Calendar, Video, Edit2, Trash2, Users } from "lucide-react";
import type { MeetingListItem } from "@/types";

interface MeetingCardProps {
  meeting: MeetingListItem;
  onEdit?: (meeting: MeetingListItem) => void;
  onDelete?: (meetingId: number) => void;
}

export default function MeetingCard({ meeting, onEdit, onDelete }: MeetingCardProps) {
  // Format duration
  const mins = Math.floor(meeting.duration_seconds / 60);
  const hours = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  const durationText = hours > 0 ? `${hours}h ${remainingMins}m` : `${mins}m`;

  const formattedDate = format(parseISO(meeting.date), "MMM d, yyyy • h:mm a");

  return (
    <div className="glass-card group relative rounded-2xl bg-[var(--bg-card)] p-5 transition-all duration-300 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-elevated)] overflow-hidden">
      {/* Subtle hover gradient accent on the left */}
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[var(--gradient-brand)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10 pl-2">
        
        {/* Left Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center shadow-[var(--shadow-brand)] flex-shrink-0">
              <Video className="w-5 h-5 text-white" />
            </div>
            <Link href={`/meetings/${meeting.id}`} className="block focus:outline-none flex-1">
              <h3 className="text-[17px] font-bold text-[var(--text-primary)] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-[image:var(--gradient-brand)] transition-all truncate leading-tight tracking-tight">
                {meeting.title}
              </h3>
            </Link>
          </div>
          
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] font-medium text-[var(--text-secondary)]">
            <div className="flex items-center gap-1.5 bg-[var(--bg-elevated)] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] shadow-sm">
              <Calendar className="w-3.5 h-3.5 text-[var(--color-brand-blue)]" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[var(--bg-elevated)] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] shadow-sm">
              <Clock className="w-3.5 h-3.5 text-[var(--color-brand-purple)]" />
              <span>{durationText}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[var(--bg-elevated)] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] shadow-sm">
              <Video className="w-3.5 h-3.5 text-[var(--color-brand-pink)]" />
              <span className="capitalize">{meeting.source.replace("_", " ")}</span>
            </div>
            {meeting.host_name && (
              <div className="flex items-center gap-1.5 bg-[var(--bg-elevated)] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] shadow-sm">
                <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Host: {meeting.host_name}</span>
              </div>
            )}
            {meeting.has_transcript === false && (
              <div className="flex items-center gap-1.5 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20 shadow-sm text-red-500 font-bold ml-1">
                <span>No Transcript</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Content / Actions */}
        <div className="flex items-center gap-5 sm:flex-col sm:items-end justify-between h-full">
          {/* Avatar stack */}
          {meeting.participants && meeting.participants.length > 0 && (
            <div className="flex -space-x-2">
              {meeting.participants.slice(0, 4).map((p, i) => (
                <div
                  key={p.id}
                  className="w-9 h-9 rounded-full bg-[var(--bg-elevated)] border-[2px] border-[var(--bg-card)] flex items-center justify-center text-[12px] font-bold text-[var(--text-primary)] shadow-sm relative transition-transform hover:scale-110 group-hover:border-[var(--bg-card-hover)]"
                  style={{ zIndex: 10 - i }}
                  title={p.name}
                >
                  {p.name.charAt(0).toUpperCase()}
                </div>
              ))}
              {meeting.participants.length > 4 && (
                <div className="w-9 h-9 rounded-full bg-[var(--interactive-secondary)] border-[2px] border-[var(--bg-card)] flex items-center justify-center text-[11px] font-bold text-[var(--interactive-primary)] shadow-sm relative z-0 transition-transform hover:scale-110 group-hover:border-[var(--bg-card-hover)]">
                  +{meeting.participants.length - 4}
                </div>
              )}
            </div>
          )}

          {/* Context Menu / Actions (Edit/Delete) */}
          <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onEdit(meeting);
                }}
                className="p-2 rounded-lg bg-[var(--interactive-secondary)] text-[var(--interactive-primary)] hover:bg-[var(--interactive-primary)] hover:text-white transition-colors"
                title="Edit Meeting"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(meeting.id);
                }}
                className="p-2 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:bg-[var(--status-error)]/20 hover:text-[var(--status-error)] transition-colors border border-[var(--border-subtle)]"
                title="Delete Meeting"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

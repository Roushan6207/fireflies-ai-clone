"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { MeetingListItem, MeetingCreate, MeetingUpdate, MeetingSource } from "@/types";

interface CreateMeetingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MeetingCreate) => Promise<void>;
}

export function CreateMeetingModal({ open, onOpenChange, onSubmit }: CreateMeetingModalProps) {
  const [title, setTitle] = useState("");
  const [source, setSource] = useState<MeetingSource>("upload");
  const [participants, setParticipants] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setLoading(true);
    try {
      await onSubmit({
        title,
        source,
        date: meetingDate ? new Date(meetingDate).toISOString() : new Date().toISOString(),
        duration_seconds: (parseInt(durationMinutes) || 30) * 60,
        host_id: 1, // mock host
        participants: participants ? participants.split(",").map(p => p.trim()).filter(Boolean) : undefined,
        transcript_text: transcriptText || undefined,
      });
      setTitle("");
      setParticipants("");
      setTranscriptText("");
      setMeetingDate("");
      setDurationMinutes("30");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card border-[var(--surface-default)]">
        <DialogHeader>
          <DialogTitle className="text-[var(--text-primary)]">Upload New Meeting</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-secondary)]">Meeting Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q4 Strategy Review"
              className="bg-[var(--surface-sunken)] border-[var(--surface-default)] text-[var(--text-primary)]"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-secondary)]">Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as MeetingSource)}
              className="w-full bg-[var(--surface-sunken)] border border-[var(--surface-default)] rounded-md px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]/50"
            >
              <option value="upload">Manual Upload</option>
              <option value="zoom">Zoom</option>
              <option value="google_meet">Google Meet</option>
              <option value="teams">Microsoft Teams</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Date &amp; Time</label>
              <Input
                type="datetime-local"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="bg-[var(--surface-sunken)] border-[var(--surface-default)] text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Duration (mins)</label>
              <Input
                type="number"
                min="1"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="bg-[var(--surface-sunken)] border-[var(--surface-default)] text-[var(--text-primary)]"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-secondary)]">Participants (comma separated)</label>
            <Input
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="Alice, Bob, Charlie"
              className="bg-[var(--surface-sunken)] border-[var(--surface-default)] text-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-secondary)]">Paste Transcript (Optional)</label>
            <textarea
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Speaker A: Hello...&#10;Speaker B: Hi..."
              className="w-full bg-[var(--surface-sunken)] border border-[var(--surface-default)] rounded-md px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]/50 h-24 resize-none custom-scrollbar"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="bg-transparent border-[var(--surface-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-sunken)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title || loading}
              className="gradient-bg text-white hover:opacity-90 shadow-sm"
            >
              {loading ? "Creating..." : "Create Meeting"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface EditMeetingModalProps {
  meeting: MeetingListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (id: number, data: MeetingUpdate) => Promise<void>;
}

export function EditMeetingModal({ meeting, open, onOpenChange, onSubmit }: EditMeetingModalProps) {
  const [title, setTitle] = useState("");
  const [participants, setParticipants] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (meeting) {
      const timer = setTimeout(() => {
        setTitle(meeting.title);
        setParticipants(meeting.participants?.map(p => p.name).join(", ") || "");
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [meeting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meeting || !title) return;
    setLoading(true);
    try {
      await onSubmit(meeting.id, { 
        title,
        participants: participants ? participants.split(",").map(p => p.trim()).filter(Boolean) : undefined,
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card border-[var(--surface-default)]">
        <DialogHeader>
          <DialogTitle className="text-[var(--text-primary)]">Edit Meeting</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-secondary)]">Meeting Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-[var(--surface-sunken)] border-[var(--surface-default)] text-[var(--text-primary)]"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-secondary)]">Participants (comma separated)</label>
            <Input
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="Alice, Bob, Charlie"
              className="bg-[var(--surface-sunken)] border-[var(--surface-default)] text-[var(--text-primary)]"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="bg-transparent border-[var(--surface-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-sunken)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title || loading || (title === meeting?.title && participants === meeting?.participants?.map(p => p.name).join(", "))}
              className="gradient-bg text-white hover:opacity-90 shadow-sm"
            >
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteMeetingModalProps {
  meeting: MeetingListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: number) => Promise<void>;
}

export function DeleteMeetingModal({ meeting, open, onOpenChange, onConfirm }: DeleteMeetingModalProps) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!meeting) return;
    setLoading(true);
    try {
      await onConfirm(meeting.id);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card border-[var(--surface-default)]">
        <DialogHeader>
          <DialogTitle className="text-[var(--text-primary)]">Delete Meeting</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Are you sure you want to delete <strong>{meeting?.title}</strong>? This action cannot be undone, and all transcripts, summaries, and action items will be permanently removed.
          </p>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="bg-transparent border-[var(--surface-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-sunken)] hover:text-[var(--text-primary)]"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="bg-[var(--status-error)] text-white hover:bg-[var(--status-error)]/90 shadow-sm"
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

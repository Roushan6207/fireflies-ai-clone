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
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setLoading(true);
    try {
      await onSubmit({
        title,
        source,
        date: new Date().toISOString(),
        duration_seconds: Math.floor(Math.random() * 3600) + 600, // mock duration
        host_id: 1, // mock host
      });
      setTitle("");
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
              className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary)]/90"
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
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (meeting) setTitle(meeting.title);
  }, [meeting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meeting || !title) return;
    setLoading(true);
    try {
      await onSubmit(meeting.id, { title });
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
              disabled={!title || loading || title === meeting?.title}
              className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary)]/90"
            >
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

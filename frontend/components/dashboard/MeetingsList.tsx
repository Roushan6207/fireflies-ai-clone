"use client";

import { useEffect, useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

import { meetingsApi } from "@/lib/api";
import type { MeetingListItem, MeetingFilters, SortOption, MeetingCreate, MeetingUpdate } from "@/types";
import MeetingCard from "./MeetingCard";
import { CreateMeetingModal, EditMeetingModal } from "./MeetingModals";

export default function MeetingsList() {
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortOption>("recency");

  // Modals state
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [meetingToEdit, setMeetingToEdit] = useState<MeetingListItem | null>(null);

  // Fetch logic
  const fetchMeetings = async () => {
    try {
      setLoading(true);
      const filters: MeetingFilters = { sort };
      if (q) filters.q = q;
      const data = await meetingsApi.list(filters);
      setMeetings(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch meetings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(fetchMeetings, 300);
    return () => clearTimeout(timeout);
  }, [q, sort]);

  // Handlers for edit/delete placeholders
  const handleEdit = (meeting: MeetingListItem) => {
    setMeetingToEdit(meeting);
    setEditOpen(true);
  };

  const handleCreateSubmit = async (data: MeetingCreate) => {
    try {
      await meetingsApi.create(data);
      toast.success("Meeting created successfully");
      fetchMeetings(); // refresh list
    } catch (err: any) {
      toast.error(err.message || "Failed to create meeting");
      throw err;
    }
  };

  const handleEditSubmit = async (id: number, data: MeetingUpdate) => {
    try {
      await meetingsApi.update(id, data);
      toast.success("Meeting updated successfully");
      fetchMeetings(); // refresh list
    } catch (err: any) {
      toast.error(err.message || "Failed to update meeting");
      throw err;
    }
  };

  const handleDelete = async (meetingId: number) => {
    if (confirm("Are you sure you want to delete this meeting?")) {
      try {
        await meetingsApi.delete(meetingId);
        setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
        toast.success("Meeting deleted");
      } catch (err: any) {
        toast.error("Failed to delete meeting");
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header Actions */}
      <div className="flex items-center justify-between mb-8">
        <div className="animate-slide-left">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Meeting Library</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Manage and search all your recorded conversations.</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white gradient-bg shadow-[var(--shadow-brand)] hover:opacity-90 transition-all duration-300 hover:-translate-y-0.5 focus:outline-none animate-fade-in"
        >
          + Upload Meeting
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between animate-fade-up">
        <div className="relative w-full sm:max-w-md group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] group-focus-within:text-[var(--interactive-primary)] transition-colors" />
          <input
            type="text"
            placeholder="Search meetings by title or participant..."
            className="w-full bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-default)] rounded-xl pl-10 pr-4 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--interactive-primary)] focus:ring-4 focus:ring-[var(--interactive-primary)]/10 transition-all shadow-inner"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-sm font-medium text-[var(--text-secondary)] whitespace-nowrap">Sort by:</label>
          <select
            className="w-full sm:w-auto bg-[var(--bg-input)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-default)] rounded-xl px-4 py-2.5 text-[14px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--interactive-primary)] focus:ring-4 focus:ring-[var(--interactive-primary)]/10 transition-all cursor-pointer shadow-inner"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
          >
            <option value="recency">Most Recent</option>
            <option value="date">Date</option>
            <option value="duration">Duration</option>
            <option value="title">Title</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="grid gap-4 stagger-children">
            {[1, 2, 3, 4].map((i) => (
               <Skeleton key={i} className="h-[120px] rounded-2xl w-full" />
            ))}
          </div>
        ) : meetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center space-y-4 glass-card border-dashed animate-scale-up">
            <div className="w-14 h-14 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-muted)] border border-[var(--border-subtle)] shadow-inner">
              <Search className="w-6 h-6 opacity-60" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">No meetings found</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5">Try adjusting your filters or search terms.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 stagger-children">
            {meetings.map((m) => (
              <MeetingCard
                key={m.id}
                meeting={m}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <CreateMeetingModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateSubmit}
      />

      <EditMeetingModal
        meeting={meetingToEdit}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={handleEditSubmit}
      />
    </div>
  );
}

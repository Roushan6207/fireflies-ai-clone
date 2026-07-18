"use client";

import { useEffect, useState, useCallback } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

import { meetingsApi } from "@/lib/api";
import type { MeetingListItem, MeetingFilters, SortOption, MeetingCreate, MeetingUpdate } from "@/types";
import MeetingCard from "./MeetingCard";
import { CreateMeetingModal, EditMeetingModal, DeleteMeetingModal } from "./MeetingModals";

export default function MeetingsList() {
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortOption>("recency");

  // Modals state
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [meetingToEdit, setMeetingToEdit] = useState<MeetingListItem | null>(null);
  const [meetingToDelete, setMeetingToDelete] = useState<MeetingListItem | null>(null);

  // Fetch logic
  const fetchMeetings = useCallback(async () => {
    try {
      setLoading(true);
      const filters: MeetingFilters = { sort };
      if (q) filters.q = q;
      const data = await meetingsApi.list(filters);
      setMeetings(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to fetch meetings";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [q, sort]);

  useEffect(() => {
    const timeout = setTimeout(fetchMeetings, 300);
    return () => clearTimeout(timeout);
  }, [fetchMeetings]);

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
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create meeting";
      toast.error(msg);
      throw err;
    }
  };

  const handleEditSubmit = async (id: number, data: MeetingUpdate) => {
    try {
      await meetingsApi.update(id, data);
      toast.success("Meeting updated successfully");
      fetchMeetings(); // refresh list
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update meeting";
      toast.error(msg);
      throw err;
    }
  };

  const handleDeleteClick = (meeting: MeetingListItem) => {
    setMeetingToDelete(meeting);
    setDeleteOpen(true);
  };

  const handleConfirmDelete = async (meetingId: number) => {
    try {
      await meetingsApi.delete(meetingId);
      setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
      toast.success("Meeting deleted");
    } catch {
      toast.error("Failed to delete meeting");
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
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[var(--color-brand-pink)] to-[var(--color-brand-purple)] shadow-[var(--shadow-brand)] hover:opacity-90 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 focus:outline-none animate-fade-in"
        >
          <span className="text-lg leading-none mt-[-2px]">+</span> Upload Meeting
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between animate-fade-up bg-[var(--bg-card)] p-2 rounded-2xl border border-[var(--border-default)] shadow-sm">
        <div className="relative w-full sm:max-w-md group flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] group-focus-within:text-[var(--interactive-primary)] transition-colors" />
          <input
            type="text"
            placeholder="Search meetings by title or participant..."
            className="w-full bg-transparent border-none pl-11 pr-5 py-2 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-0 transition-all"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="w-px h-8 bg-[var(--border-subtle)] hidden sm:block"></div>
        <div className="flex items-center gap-3 w-full sm:w-auto px-2">
          <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">Sort:</label>
          <select
            className="w-full sm:w-auto bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-lg px-4 py-1.5 text-[13px] font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--interactive-primary)] transition-all cursor-pointer shadow-sm appearance-none outline-none"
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
          <div className="flex flex-col items-center justify-center h-80 text-center space-y-5 glass-card bg-[var(--bg-elevated)] border-dashed border-[var(--border-strong)] animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[var(--color-brand-purple)]/20 to-[var(--color-brand-pink)]/20 flex items-center justify-center text-[var(--text-primary)] border border-[var(--border-brand)] shadow-inner">
              <Search className="w-7 h-7 opacity-80 text-[var(--color-brand-purple)]" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">No meetings found</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-[250px] mx-auto">Try adjusting your filters or search terms to find what you&apos;re looking for.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 stagger-children">
            {meetings.map((m) => (
              <MeetingCard
                key={m.id}
                meeting={m}
                onEdit={handleEdit}
                onDelete={() => handleDeleteClick(m)}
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
      <DeleteMeetingModal
        meeting={meetingToDelete}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

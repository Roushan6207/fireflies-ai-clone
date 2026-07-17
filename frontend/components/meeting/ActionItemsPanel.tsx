"use client";

import { useState, useEffect } from "react";
import { CheckSquare, Square, Trash2, Plus, Edit2, X, Check } from "lucide-react";
import { toast } from "sonner";
import type { ActionItem, ActionItemCreate, ActionItemUpdateText } from "@/types";
import { summariesApi } from "@/lib/api";

interface ActionItemsPanelProps {
  meetingId: number;
  initialItems: ActionItem[];
}

export function ActionItemsPanel({ meetingId, initialItems }: ActionItemsPanelProps) {
  const [items, setItems] = useState<ActionItem[]>(initialItems);
  
  // Sync state when initialItems load asynchronously
  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");

  const [editTaskText, setEditTaskText] = useState("");
  const [editTaskAssignee, setEditTaskAssignee] = useState("");

  const handleToggle = async (item: ActionItem) => {
    try {
      const updated = await summariesApi.toggleActionItem(meetingId, item.id, !item.is_completed);
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    } catch (err: any) {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await summariesApi.deleteActionItem(meetingId, id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Action item deleted");
    } catch (err: any) {
      toast.error("Failed to delete item");
    }
  };

  const handleAddSubmit = async () => {
    if (!newTaskText || !newTaskAssignee) {
      toast.error("Please fill in both task and assignee");
      return;
    }
    try {
      const payload: ActionItemCreate = {
        text: newTaskText,
        assignee_name: newTaskAssignee,
        is_completed: false,
      };
      const created = await summariesApi.createActionItem(meetingId, payload);
      setItems((prev) => [...prev, created]);
      setNewTaskText("");
      setNewTaskAssignee("");
      setIsAdding(false);
      toast.success("Added action item");
    } catch (err: any) {
      toast.error("Failed to add action item");
    }
  };

  const startEdit = (item: ActionItem) => {
    setEditingId(item.id);
    setEditTaskText(item.text);
    setEditTaskAssignee(item.assignee_name);
  };

  const handleEditSubmit = async (id: number) => {
    if (!editTaskText || !editTaskAssignee) {
      toast.error("Task and assignee cannot be empty");
      return;
    }
    try {
      const payload: ActionItemUpdateText = {
        text: editTaskText,
        assignee_name: editTaskAssignee,
      };
      const updated = await summariesApi.updateActionItem(meetingId, id, payload);
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setEditingId(null);
      toast.success("Action item updated");
    } catch (err: any) {
      toast.error("Failed to update action item");
    }
  };

  return (
    <div className="glass-card flex flex-col overflow-hidden bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl shadow-sm">
      <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-elevated)]">
        <h3 className="font-semibold text-sm text-[var(--text-primary)] flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-[var(--interactive-primary)]" />
          Action Items
        </h3>
        <button
          onClick={() => setIsAdding(true)}
          className="p-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-md transition-colors text-[var(--text-secondary)] shadow-sm"
          title="Add Action Item"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-5 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-200 group ${
              item.is_completed
                ? "bg-[var(--bg-elevated)]/50 border-transparent opacity-60"
                : "bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:shadow-sm"
            }`}
          >
            <button
              onClick={() => handleToggle(item)}
              className="mt-0.5 flex-shrink-0 text-[var(--interactive-primary)] focus:outline-none transition-transform active:scale-95"
            >
              {item.is_completed ? <CheckSquare className="w-5 h-5 fill-[var(--interactive-secondary)]" /> : <Square className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--interactive-primary)] transition-colors" />}
            </button>

            {editingId === item.id ? (
              <div className="flex-1 space-y-3">
                <input
                  type="text"
                  value={editTaskText}
                  onChange={(e) => setEditTaskText(e.target.value)}
                  className="w-full bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--interactive-primary)] outline-none"
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--text-muted)] font-medium">@</span>
                    <input
                      type="text"
                      value={editTaskAssignee}
                      onChange={(e) => setEditTaskAssignee(e.target.value)}
                      className="w-24 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-md px-2 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--interactive-primary)] outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditingId(null)} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--status-error)] hover:bg-[var(--status-error)]/10 rounded-md transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleEditSubmit(item.id)} className="p-1.5 text-[var(--interactive-primary)] hover:bg-[var(--interactive-secondary)] rounded-md transition-colors">
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 min-w-0">
                  <p className={`text-[13px] leading-relaxed transition-all ${item.is_completed ? "line-through text-[var(--text-muted)]" : "text-[var(--text-primary)]"}`}>
                    {item.text}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className={`px-2 py-0.5 rounded-md font-medium tracking-wide ${item.is_completed ? "bg-[var(--bg-card)] text-[var(--text-muted)]" : "bg-[var(--interactive-secondary)] text-[var(--color-brand-purple)] border border-[var(--border-brand)]"}`}>
                      @{item.assignee_name}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => startEdit(item)}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--interactive-primary)] hover:bg-[var(--interactive-secondary)] rounded-md transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--status-error)] hover:bg-[var(--status-error)]/10 rounded-md transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {isAdding && (
          <div className="p-4 rounded-xl border border-[var(--interactive-primary)]/50 bg-[var(--bg-elevated)] space-y-3 shadow-inner">
            <input
              type="text"
              placeholder="What needs to be done?"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              className="w-full bg-[var(--bg-card)] border border-transparent focus:border-[var(--interactive-primary)]/50 rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] outline-none transition-colors"
              autoFocus
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-muted)] font-medium">Assign to:</span>
                <input
                  type="text"
                  placeholder="Name"
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="w-24 bg-[var(--bg-card)] border border-transparent focus:border-[var(--interactive-primary)]/50 rounded-md px-2 py-1.5 text-xs text-[var(--text-primary)] outline-none transition-colors"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setIsAdding(false)} className="text-xs font-medium px-3 py-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors">
                  Cancel
                </button>
                <button onClick={handleAddSubmit} className="text-xs font-semibold text-white gradient-bg px-3 py-1.5 rounded-md hover:opacity-90 shadow-[var(--shadow-brand)] transition-opacity">
                  Add Item
                </button>
              </div>
            </div>
          </div>
        )}

        {!isAdding && items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 text-[var(--text-muted)] space-y-2">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center border border-[var(--border-subtle)]">
              <CheckSquare className="w-5 h-5 opacity-40" />
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)] mt-1">No Action Items</p>
            <p className="text-xs">No tasks recorded for this meeting.</p>
          </div>
        )}
      </div>
    </div>
  );
}

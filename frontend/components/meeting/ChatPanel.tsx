"use client";

import { useState, useRef, useEffect } from "react";
import { X, Send, Sparkles, User } from "lucide-react";
import { chatApi } from "@/lib/api";

interface ChatPanelProps {
  meetingId: number;
  onClose: () => void;
}

export function ChatPanel({ meetingId, onClose }: ChatPanelProps) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage = query.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setQuery("");
    setLoading(true);

    try {
      const response = await chatApi.askAi(meetingId, userMessage);
      setMessages((prev) => [...prev, { role: "ai", content: response.answer }]);
    } catch (err: unknown) {
      console.error(err);
      setMessages((prev) => [...prev, { role: "ai", content: "Sorry, I encountered an error while trying to answer that." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 w-[400px] max-w-[calc(100vw-3rem)] h-[550px] max-h-[calc(100vh-6rem)] bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl flex flex-col z-[100] overflow-hidden shadow-[var(--shadow-modal)] animate-fade-up">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-elevated)] relative shrink-0">
        <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--gradient-brand)]" />
        <div className="flex items-center gap-2.5 mt-1">
          <div className="w-8 h-8 rounded-full bg-[var(--interactive-secondary)] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[var(--color-brand-purple)]" />
          </div>
          <div>
            <h3 className="font-bold text-[15px] text-[var(--text-primary)] leading-tight">Ask AI</h3>
            <p className="text-[11px] font-medium text-[var(--text-muted)]">Fireflies Intelligence</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-[var(--bg-card-hover)] rounded-full transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)] focus:outline-none">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5 custom-scrollbar bg-[var(--bg-base)]">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-70">
            <div className="w-16 h-16 rounded-full bg-[var(--interactive-secondary)] flex items-center justify-center border border-[var(--border-brand)]">
              <Sparkles className="w-8 h-8 text-[var(--color-brand-purple)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Ask anything about this meeting</p>
              <p className="text-[13px] text-[var(--text-muted)] mt-1">e.g., &quot;What were the key decisions?&quot;</p>
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 animate-fade-in ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.role === "user" ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]" : "bg-[var(--interactive-primary)] text-white"}`}>
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              </div>
              <div className={`p-3.5 rounded-2xl max-w-[85%] text-[14px] leading-relaxed shadow-sm whitespace-pre-wrap ${msg.role === "user" ? "bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-tr-sm" : "bg-[var(--interactive-secondary)] border border-[var(--border-brand)] text-[var(--text-primary)] rounded-tl-sm"}`}>
                {msg.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-[var(--interactive-primary)] text-white shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="px-4 py-3.5 rounded-2xl bg-[var(--interactive-secondary)] border border-[var(--border-brand)] text-sm rounded-tl-sm flex items-center gap-1.5 h-[52px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--interactive-primary)] animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--interactive-primary)] animate-bounce delay-75" />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--interactive-primary)] animate-bounce delay-150" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question..."
              className="w-full pl-4 pr-10 py-3 bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl text-sm focus:outline-none focus:border-[var(--interactive-primary)] focus:ring-2 focus:ring-[var(--interactive-primary)]/20 text-[var(--text-primary)] transition-all placeholder:text-[var(--text-muted)]"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="w-[46px] h-[46px] rounded-xl gradient-bg text-white flex items-center justify-center disabled:opacity-50 hover:opacity-90 transition-opacity focus:outline-none shadow-[var(--shadow-brand)] flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

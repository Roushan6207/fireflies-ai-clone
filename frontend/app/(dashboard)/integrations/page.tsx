"use client";

import { useState } from "react";
import { Video, MessageSquare, Database, Check, ExternalLink, Power, PowerOff } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  {
    id: "video",
    name: "Video Conferencing",
    icon: <Video className="w-5 h-5 text-[var(--color-brand-purple)]" />,
    integrations: [
      { id: "zoom", name: "Zoom", logo: "📹", desc: "Auto-join and record Zoom meetings", connected: true },
      { id: "gmeet", name: "Google Meet", logo: "🎥", desc: "Record and transcribe Google Meet calls", connected: false },
      { id: "teams", name: "MS Teams", logo: "💬", desc: "Integrate with Microsoft Teams meetings", connected: false },
    ]
  },
  {
    id: "productivity",
    name: "Productivity & Chat",
    icon: <MessageSquare className="w-5 h-5 text-[var(--color-brand-pink)]" />,
    integrations: [
      { id: "slack", name: "Slack", logo: "⚡", desc: "Get meeting summaries in Slack channels", connected: true },
      { id: "notion", name: "Notion", logo: "📝", desc: "Export notes and action items to Notion", connected: false },
    ]
  },
  {
    id: "crm",
    name: "CRM & Sales",
    icon: <Database className="w-5 h-5 text-[var(--color-brand-blue)]" />,
    integrations: [
      { id: "salesforce", name: "Salesforce", logo: "☁️", desc: "Sync action items with Salesforce CRM", connected: false },
      { id: "hubspot", name: "HubSpot", logo: "🎯", desc: "Log meeting transcripts to HubSpot contacts", connected: false },
    ]
  }
];

export default function IntegrationsPage() {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [connections, setConnections] = useState<Record<string, boolean>>(
    CATEGORIES.flatMap(c => c.integrations).reduce((acc, curr) => ({ ...acc, [curr.id]: curr.connected }), {})
  );

  const toggleConnection = (id: string, currentlyConnected: boolean) => {
    setLoadingId(id);
    setTimeout(() => {
      setConnections(prev => ({ ...prev, [id]: !currentlyConnected }));
      setLoadingId(null);
      toast.success(currentlyConnected ? "Integration disconnected" : "Integration connected successfully");
    }, 1000);
  };

  return (
    <div className="max-w-none space-y-10 animate-fade-in pb-12">
      <div className="pt-6">
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">Integrations</h1>
        <p className="text-[var(--text-secondary)] mt-2 max-w-2xl text-lg">
          Connect your favorite tools to automate your meeting workflow and sync intelligence everywhere.
        </p>
      </div>

      <div className="space-y-10">
        {CATEGORIES.map((category) => (
          <div key={category.id} className="space-y-4 animate-fade-up">
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-2">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center border border-[var(--border-subtle)] shadow-sm">
                {category.icon}
              </div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{category.name}</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {category.integrations.map((integration) => {
                const isConnected = connections[integration.id];
                const isLoading = loadingId === integration.id;
                
                return (
                  <div 
                    key={integration.id} 
                    className={`glass-card p-5 rounded-2xl flex flex-col gap-4 transition-all duration-300 border hover:shadow-[var(--shadow-elevated)] group ${
                      isConnected 
                        ? "bg-[var(--bg-card)] border-[var(--interactive-primary)]/40 shadow-sm" 
                        : "bg-[var(--bg-card)] border-[var(--border-default)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-sm flex items-center justify-center text-3xl group-hover:scale-105 transition-transform">
                          {integration.logo}
                        </div>
                        <h3 className="font-bold text-[17px] text-[var(--text-primary)] leading-tight">
                          {integration.name}
                        </h3>
                      </div>
                      {isConnected && (
                        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--status-success)]/10 text-[var(--status-success)] text-[11px] font-bold uppercase tracking-wider border border-[var(--status-success)]/20 shadow-sm">
                          <Check className="w-3 h-3" strokeWidth={3} /> Active
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
                      {integration.desc}
                    </p>
                    
                    <div className="pt-4 mt-auto border-t border-[var(--border-subtle)] flex items-center justify-between">
                      {isConnected ? (
                        <>
                          <button className="text-[12px] font-medium text-[var(--interactive-primary)] hover:underline flex items-center gap-1 transition-all">
                            Settings <ExternalLink className="w-3 h-3" />
                          </button>
                          <button
                            disabled={isLoading}
                            onClick={() => toggleConnection(integration.id, true)}
                            className="px-4 py-1.5 rounded-lg border border-[var(--status-error)]/30 text-[var(--status-error)] hover:bg-[var(--status-error)]/10 text-[13px] font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {isLoading ? "Disconnecting..." : <><PowerOff className="w-3.5 h-3.5" /> Disconnect</>}
                          </button>
                        </>
                      ) : (
                        <button
                          disabled={isLoading}
                          onClick={() => toggleConnection(integration.id, false)}
                          className="w-full py-2 rounded-xl bg-[var(--interactive-secondary)] text-[var(--interactive-primary)] hover:bg-[var(--interactive-primary)] hover:text-white font-bold text-[14px] transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isLoading ? "Connecting..." : <><Power className="w-4 h-4" /> Connect</>}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

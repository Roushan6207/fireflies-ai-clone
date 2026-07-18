"use client";

import { useEffect, useState } from "react";
import { BarChart2, Clock, Users, CheckCircle2, TrendingUp, Mic } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsApi } from "@/lib/api";
import type { MeetingListItem } from "@/types";
import Link from "next/link";
import dynamic from "next/dynamic";

const BarChart = dynamic(() => import("recharts").then(mod => mod.BarChart), { ssr: false });
const Bar = dynamic(() => import("recharts").then(mod => mod.Bar), { ssr: false });
const XAxis = dynamic(() => import("recharts").then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import("recharts").then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import("recharts").then(mod => mod.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then(mod => mod.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then(mod => mod.ResponsiveContainer), { ssr: false });
const PieChart = dynamic(() => import("recharts").then(mod => mod.PieChart), { ssr: false });
const Pie = dynamic(() => import("recharts").then(mod => mod.Pie), { ssr: false });
const Cell = dynamic(() => import("recharts").then(mod => mod.Cell), { ssr: false });

interface GlobalAnalytics {
  total_meetings: number;
  total_duration_seconds: number;
  average_duration_seconds: number;
  total_participants: number;
  action_items: {
    total: number;
    completed: number;
  };
}

export default function AnalyticsPage() {
  const [data, setData] = useState<GlobalAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [recentMeetings, setRecentMeetings] = useState<MeetingListItem[]>([]);

  useEffect(() => {
    let mounted = true;
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [result, meetingsList] = await Promise.all([
          analyticsApi.getGlobal(),
          import('@/lib/api').then(m => m.meetingsApi.list({ sort: 'recency' }))
        ]);
        if (mounted) {
          setData(result as GlobalAnalytics);
          setRecentMeetings(meetingsList.slice(0, 5));
        }
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load analytics";
        if (mounted) setError(errorMessage);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchAnalytics();
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 max-w-none">
        <div className="space-y-2">
          <Skeleton className="w-64 h-8" />
          <Skeleton className="w-40 h-4" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">Analytics Unavailable</h2>
        <p className="text-[var(--text-muted)] mt-2">{error}</p>
      </div>
    );
  }

  const { total_meetings, total_duration_seconds, total_participants, action_items } = data;

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const statCards = [
    {
      label: "Total Meetings",
      value: total_meetings,
      icon: <Mic className="w-5 h-5 text-[var(--color-brand-purple)]" />,
      trend: "+12% this month",
    },
    {
      label: "Total Audio Time",
      value: formatDuration(total_duration_seconds),
      icon: <Clock className="w-5 h-5 text-[var(--color-brand-pink)]" />,
      trend: "+5% this month",
    },
    {
      label: "Action Items Completion",
      value: `${action_items.total > 0 ? Math.round((action_items.completed / action_items.total) * 100) : 0}%`,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
      trend: `${action_items.completed} / ${action_items.total} completed`,
    },
    {
      label: "Total Participants",
      value: total_participants,
      icon: <Users className="w-5 h-5 text-[var(--color-brand-blue)]" />,
      trend: "+2% this month",
    }
  ];

  // Mock data for charts since backend only gives global stats right now
  const activityData = [
    { name: 'Mon', meetings: 4 },
    { name: 'Tue', meetings: 3 },
    { name: 'Wed', meetings: 7 },
    { name: 'Thu', meetings: 2 },
    { name: 'Fri', meetings: 6 },
    { name: 'Sat', meetings: 1 },
    { name: 'Sun', meetings: 0 },
  ];

  const pieData = [
    { name: 'Completed Tasks', value: action_items.completed, color: '#10B981' },
    { name: 'Pending Tasks', value: action_items.total - action_items.completed, color: '#F43F5E' },
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-none">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Analytics Dashboard</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">Overview of your meeting intelligence and productivity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <div key={idx} className="glass-card bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl p-6 shadow-sm hover:border-[var(--border-strong)] transition-all group overflow-hidden relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--gradient-brand)] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center shadow-inner border border-[var(--border-subtle)]">
                {stat.icon}
              </div>
              <TrendingUp className="w-4 h-4 text-[var(--text-muted)]" />
            </div>
            <h3 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">{stat.value}</h3>
            <p className="text-sm font-medium text-[var(--text-secondary)] mt-1">{stat.label}</p>
            <p className="text-[11px] font-medium text-[var(--text-muted)] mt-3 pt-3 border-t border-[var(--border-subtle)]">
              {stat.trend}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl p-6 shadow-sm hover:border-[var(--border-strong)] transition-all">
          <div className="flex items-center gap-2 mb-6">
            <BarChart2 className="w-5 h-5 text-[var(--color-brand-purple)]" />
            <h3 className="font-semibold text-[var(--text-primary)]">Meeting Activity (This Week)</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBrand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-brand-purple)" stopOpacity={1}/>
                    <stop offset="95%" stopColor="var(--color-brand-pink)" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-elevated)' }}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)', borderRadius: '8px', color: 'var(--text-primary)' }} 
                />
                <Bar dataKey="meetings" fill="url(#colorBrand)" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl p-6 shadow-sm hover:border-[var(--border-strong)] transition-all">
          <div className="flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-[var(--text-primary)]">Action Items Breakdown</h3>
          </div>
          <div className="h-72 w-full flex items-center justify-center">
            {action_items.total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)', borderRadius: '8px', color: 'var(--text-primary)' }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-[var(--text-muted)] text-sm">
                No action items available to analyze.
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Recent Meetings Widget */}
      <div className="glass-card bg-[var(--bg-card)] border border-[var(--border-default)] rounded-2xl p-6 shadow-sm mt-6">
        <h3 className="font-semibold text-[var(--text-primary)] mb-4">Recent Meetings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[12px] text-[var(--text-secondary)] uppercase bg-[var(--bg-elevated)] border-b border-[var(--border-default)]">
              <tr>
                <th className="px-4 py-3 font-medium rounded-tl-lg">Title</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium rounded-tr-lg">Duration</th>
              </tr>
            </thead>
            <tbody>
              {recentMeetings.map((meeting: MeetingListItem) => (
                <tr key={meeting.id} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] transition-all duration-200 group">
                  <td className="px-4 py-3.5 font-semibold text-[13px] text-[var(--text-primary)] group-hover:text-[var(--color-brand-purple)] transition-colors">
                    <Link href={`/meetings/${meeting.id}`} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[var(--color-brand-purple)]/20 to-[var(--color-brand-pink)]/20 flex items-center justify-center border border-[var(--border-brand)]">
                        <Mic className="w-3 h-3 text-[var(--color-brand-purple)]" />
                      </div>
                      {meeting.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="whitespace-nowrap px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-md bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shadow-sm">
                      {meeting.source.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] font-medium text-[var(--text-secondary)]">{new Date(meeting.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-[var(--interactive-secondary)] text-[var(--interactive-primary)] border border-[var(--interactive-primary)]/20 shadow-sm">
                      {Math.floor(meeting.duration_seconds / 60)}m
                    </span>
                  </td>
                </tr>
              ))}
              {recentMeetings.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[var(--text-muted)]">No recent meetings found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

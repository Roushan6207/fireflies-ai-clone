import { useState, useEffect } from "react";
import { toast } from "sonner";
import { meetingsApi, transcriptsApi, summariesApi } from "@/lib/api";
import type { Meeting, TranscriptEntry, Summary, ActionItem } from "@/types";

export function useMeetingData(meetingId: number) {
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // First, fetch the core meeting object. If this fails, the meeting doesn't exist.
        const mData = await meetingsApi.get(meetingId);
        if (!mounted) return;
        setMeeting(mData);

        // Fetch optional AI-generated data concurrently.
        // We catch errors so that a 404 on summary/transcript doesn't break the whole page.
        const [tData, sData, aData] = await Promise.all([
          transcriptsApi.get(meetingId).catch(() => []),
          summariesApi.get(meetingId).catch(() => null),
          summariesApi.getActionItems(meetingId).catch(() => []),
        ]);

        if (!mounted) return;
        
        setTranscript(tData);
        setSummary(sData);
        setActionItems(aData);
      } catch (err: unknown) {
        if (mounted) {
          const msg = err instanceof Error ? err.message : "Failed to load meeting details";
          setError(msg);
          toast.error(msg);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [meetingId]);

  return {
    meeting,
    transcript,
    summary,
    setSummary,
    actionItems,
    setActionItems,
    loading,
    error,
  };
}

import type { Metadata } from "next";
import { MeetingWorkspace } from "@/components/meeting/MeetingWorkspace";

export const metadata: Metadata = {
  title: "Meeting Detail | Fireflies.ai Clone",
  description: "View transcript, summary, and action items for this meeting.",
};

export default async function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  return <MeetingWorkspace meetingId={parseInt(resolvedParams.id)} />;
}

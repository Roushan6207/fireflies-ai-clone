import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  const id = parseInt(resolvedParams.id, 10);
  if (isNaN(id)) notFound();
  
  return <MeetingWorkspace meetingId={id} />;
}

import type { Metadata } from "next";
import MeetingsList from "@/components/dashboard/MeetingsList";

export const metadata: Metadata = {
  title: "Meetings | Fireflies.ai Clone",
  description: "Browse and search your meeting library.",
};

export default function MeetingsPage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      <MeetingsList />
    </div>
  );
}

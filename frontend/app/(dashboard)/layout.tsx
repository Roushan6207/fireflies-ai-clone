import { DashboardLayout } from "@/components/layout/DashboardLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

/**
 * Dashboard route group layout.
 * The (dashboard) folder name is a Next.js route group — it doesn't appear in the URL.
 * All routes inside share the Sidebar + Navbar via DashboardLayout.
 */
export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}

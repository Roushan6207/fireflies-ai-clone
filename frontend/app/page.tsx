import { redirect } from "next/navigation";

/**
 * Root page — immediately redirect to the meetings dashboard.
 */
export default function RootPage() {
  redirect("/meetings");
}

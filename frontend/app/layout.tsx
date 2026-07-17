import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: {
    default: "Fireflies — AI Meeting Assistant",
    template: "%s | Fireflies",
  },
  description:
    "Browse, search, and analyze your meeting transcripts with AI-powered summaries and action items.",
  keywords: ["meetings", "transcription", "AI", "notes", "summaries"],
  authors: [{ name: "Fireflies Clone" }],
  openGraph: {
    title: "Fireflies — AI Meeting Assistant",
    description: "AI-powered meeting notes and transcription platform.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}

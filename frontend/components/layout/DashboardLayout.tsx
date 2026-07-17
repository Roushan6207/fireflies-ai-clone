"use client";

/**
 * DashboardLayout — wraps all dashboard pages with the Sidebar + Navbar.
 */

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="main-layout">
      {/* Sidebar */}
      <Sidebar />

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content area */}
      <div className="main-content">
        <Navbar
          title={title}
          onMobileMenuToggle={() => setMobileMenuOpen((o) => !o)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8" id="main-content" role="main">
          <div className="page-shell">{children}</div>
        </main>
      </div>
    </div>
  );
}

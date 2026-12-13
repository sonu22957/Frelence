"use client";

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { useAuth } from "@/hooks/useAuth";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { loading, isAuthenticated } = useAuth({
    redirectTo: "/admin/login",
  });

  if (loading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row dark:bg-slate-900/40">
      <AdminSidebar />
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

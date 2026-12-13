"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Code2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const ADMIN_NAV = [
  {
    href: "/admin/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/dashboard/projects",
    label: "Projects",
    icon: FolderKanban,
  },
  {
    href: "/admin/dashboard/inquiries",
    label: "Inquiries",
    icon: MessageSquareText,
  },
  {
    href: "/admin/dashboard/clients",
    label: "Clients",
    icon: Users,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { admin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-950 px-4 py-6 text-slate-200">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2.5 text-lg font-bold text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Code2 className="h-5 w-5" />
            </span>
            <span>Admin Panel</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 pt-4">
        {admin && (
          <div className="mb-3 rounded-xl bg-slate-900/80 px-3.5 py-2.5">
            <p className="truncate text-sm font-semibold text-white">
              {admin.name}
            </p>
            <p className="truncate text-xs text-slate-400">{admin.email}</p>
          </div>
        )}
        <button
          type="button"
          onClick={() => void logout("/admin/login")}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-950/40 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3 text-white lg:hidden">
        <Link href="/admin/dashboard" className="flex items-center gap-2 font-bold">
          <Code2 className="h-5 w-5 text-indigo-400" />
          <span>Admin Panel</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar"
          className="rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-900"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 shrink-0 border-r border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>
    </>
  );
}

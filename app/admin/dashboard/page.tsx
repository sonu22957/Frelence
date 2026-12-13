"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban, MessageSquareText, Users } from "lucide-react";
import DashboardStats from "@/components/admin/DashboardStats";
import type { InquiriesApiResponse, InquiryItem } from "@/types/inquiry";
import type { ProjectItem, ProjectsApiResponse } from "@/types/project";

export default function AdminDashboardPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [projRes, inqRes] = await Promise.all([
          fetch("/api/projects?all=true", {
            credentials: "include",
            cache: "no-store",
          }),
          fetch("/api/inquiries", {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (!active) return;

        if (projRes.ok) {
          const projData = (await projRes.json()) as ProjectsApiResponse;
          if (projData.success && Array.isArray(projData.data)) {
            setProjects(projData.data);
          }
        }

        if (inqRes.ok) {
          const inqData = (await inqRes.json()) as InquiriesApiResponse;
          if (inqData.success && Array.isArray(inqData.data)) {
            setInquiries(inqData.data);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const recentInquiries = inquiries.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor portfolio projects and incoming client inquiries.
        </p>
      </div>

      <DashboardStats
        projects={projects}
        inquiries={inquiries}
        loading={loading}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/dashboard/projects"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-indigo-500/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
              <FolderKanban className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Manage Projects
              </p>
              <p className="text-xs text-slate-500">Add, edit, or publish</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          href="/admin/dashboard/inquiries"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-indigo-500/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-600/10 text-cyan-600 dark:text-cyan-400">
              <MessageSquareText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Review Inquiries
              </p>
              <p className="text-xs text-slate-500">Update lead statuses</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          href="/admin/dashboard/clients"
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-indigo-500/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Clients Directory
              </p>
              <p className="text-xs text-slate-500">Grouped contact history</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Inquiries
          </h2>
          <Link
            href="/admin/dashboard/inquiries"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            View All
          </Link>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading recent activity...</p>
        ) : recentInquiries.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No inquiries received yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {recentInquiries.map((inq) => (
              <div
                key={inq._id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {inq.name}{" "}
                    {inq.companyName && (
                      <span className="text-xs text-slate-500">
                        ({inq.companyName})
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {inq.projectType} · {inq.email}
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {inq.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

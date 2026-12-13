"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FolderKanban,
  Inbox,
  MessageSquarePlus,
} from "lucide-react";
import type { InquiriesApiResponse, InquiryItem } from "@/types/inquiry";
import type { ProjectItem, ProjectsApiResponse } from "@/types/project";

interface DashboardStatsProps {
  projects?: ProjectItem[];
  inquiries?: InquiryItem[];
  loading?: boolean;
}

export default function DashboardStats({
  projects: externalProjects,
  inquiries: externalInquiries,
  loading: externalLoading,
}: DashboardStatsProps) {
  const shouldFetch =
    externalProjects === undefined || externalInquiries === undefined;

  const [fetchedProjects, setFetchedProjects] = useState<ProjectItem[]>([]);
  const [fetchedInquiries, setFetchedInquiries] = useState<InquiryItem[]>([]);
  const [internalLoading, setInternalLoading] = useState<boolean>(shouldFetch);

  useEffect(() => {
    if (!shouldFetch) return;

    let active = true;

    async function loadData() {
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
            setFetchedProjects(projData.data);
          }
        }

        if (inqRes.ok) {
          const inqData = (await inqRes.json()) as InquiriesApiResponse;
          if (inqData.success && Array.isArray(inqData.data)) {
            setFetchedInquiries(inqData.data);
          }
        }
      } finally {
        if (active) {
          setInternalLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };
  }, [shouldFetch]);

  const projects = externalProjects ?? fetchedProjects;
  const inquiries = externalInquiries ?? fetchedInquiries;
  const isLoading = externalLoading ?? internalLoading;

  const publishedCount = projects.filter((p) => p.published).length;
  const newInquiriesCount = inquiries.filter((i) => i.status === "New").length;
  const activeOrCompletedCount = inquiries.filter(
    (i) => i.status === "In Progress" || i.status === "Completed"
  ).length;

  const cards = [
    {
      label: "Total Projects",
      value: projects.length,
      subtext: `${publishedCount} published · ${projects.length - publishedCount} draft`,
      icon: FolderKanban,
      accent: "bg-indigo-600/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Total Inquiries",
      value: inquiries.length,
      subtext: "All client submissions",
      icon: Inbox,
      accent: "bg-cyan-600/10 text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "New Inquiries",
      value: newInquiriesCount,
      subtext: "Awaiting initial reply",
      icon: MessageSquarePlus,
      accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      label: "Active / Completed",
      value: activeOrCompletedCount,
      subtext: "In progress or delivered",
      icon: CheckCircle2,
      accent: "bg-emerald-600/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
              {isLoading ? "—" : card.value}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {card.subtext}
            </p>
          </div>
        );
      })}
    </div>
  );
}

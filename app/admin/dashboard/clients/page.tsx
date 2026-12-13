"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Loader2, Mail, Phone, Search } from "lucide-react";
import type {
  InquiriesApiResponse,
  InquiryItem,
  InquiryStatus,
} from "@/types/inquiry";

interface ClientSummary {
  email: string;
  name: string;
  phone: string;
  companyName: string;
  inquiryCount: number;
  latestProjectType: string;
  latestStatus: InquiryStatus;
}

export default function AdminClientsPage() {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    async function loadClients() {
      try {
        const response = await fetch("/api/inquiries", {
          credentials: "include",
          cache: "no-store",
        });
        const result = (await response.json()) as InquiriesApiResponse;

        if (!active) return;

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load client records");
        }

        setInquiries(result.data ?? []);
        setError(null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load client records"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadClients();

    return () => {
      active = false;
    };
  }, []);

  const clients = useMemo<ClientSummary[]>(() => {
    const map = new Map<string, ClientSummary>();

    for (const item of inquiries) {
      const key = item.email.toLowerCase();
      const existing = map.get(key);

      if (!existing) {
        map.set(key, {
          email: item.email,
          name: item.name,
          phone: item.phone,
          companyName: item.companyName || "",
          inquiryCount: 1,
          latestProjectType: item.projectType,
          latestStatus: item.status,
        });
      } else {
        existing.inquiryCount += 1;
        if (!existing.companyName && item.companyName) {
          existing.companyName = item.companyName;
        }
      }
    }

    const query = search.trim().toLowerCase();
    const list = Array.from(map.values());
    if (!query) return list;

    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.companyName.toLowerCase().includes(query)
    );
  }, [inquiries, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Clients Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Unique client contacts aggregated from submitted inquiries.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client or company..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading clients...</span>
        </div>
      ) : clients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No client contacts found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => (
            <div
              key={client.email}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {client.name}
                  </h2>
                  {client.companyName && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400">
                      <Building2 className="h-3.5 w-3.5" />
                      {client.companyName}
                    </p>
                  )}
                </div>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {client.inquiryCount}{" "}
                  {client.inquiryCount === 1 ? "inquiry" : "inquiries"}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{client.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{client.phone}</span>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                <span className="text-slate-500">
                  {client.latestProjectType}
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {client.latestStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

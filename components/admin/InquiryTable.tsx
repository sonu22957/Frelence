"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { INQUIRY_STATUSES } from "@/lib/schemas";
import type {
  InquiriesApiResponse,
  InquiryItem,
  InquiryStatus,
} from "@/types/inquiry";

interface InquiryTableProps {
  initialInquiries?: InquiryItem[];
  onDataChange?: (inquiries: InquiryItem[]) => void;
}

const STATUS_BADGE_MAP: Record<InquiryStatus, string> = {
  New: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  Contacted:
    "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  "In Progress":
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  Completed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  Rejected:
    "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

export default function InquiryTable({
  initialInquiries,
  onDataChange,
}: InquiryTableProps) {
  const [inquiries, setInquiries] = useState<InquiryItem[]>(
    initialInquiries ?? []
  );
  const [loading, setLoading] = useState<boolean>(!initialInquiries);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(
    null
  );

  const syncList = useCallback(
    (nextList: InquiryItem[]) => {
      setInquiries(nextList);
      onDataChange?.(nextList);
    },
    [onDataChange]
  );

  const loadFromServer = useCallback(async () => {
    const response = await fetch("/api/inquiries", {
      credentials: "include",
      cache: "no-store",
    });
    const result = (await response.json()) as InquiriesApiResponse;

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to fetch inquiries");
    }

    return result.data ?? [];
  }, []);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadFromServer();
      syncList(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load inquiries"
      );
    } finally {
      setLoading(false);
    }
  }, [loadFromServer, syncList]);

  useEffect(() => {
    if (initialInquiries) return;
    let active = true;

    async function run() {
      try {
        const data = await loadFromServer();
        if (active) {
          syncList(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load inquiries"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void run();

    return () => {
      active = false;
    };
  }, [initialInquiries, loadFromServer, syncList]);

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: InquiryItem;
      };

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Failed to update inquiry status");
      }

      const updatedList = inquiries.map((item) =>
        item._id === id ? result.data! : item
      );
      syncList(updatedList);
      if (selectedInquiry?._id === id) {
        setSelectedInquiry(result.data);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update inquiry status"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this inquiry permanently?")) return;

    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete inquiry");
      }

      syncList(inquiries.filter((item) => item._id !== id));
      if (selectedInquiry?._id === id) {
        setSelectedInquiry(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete inquiry"
      );
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        (item.companyName ?? "").toLowerCase().includes(query) ||
        item.projectType.toLowerCase().includes(query)
      );
    });
  }, [inquiries, search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, email, or project..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["All", ...INQUIRY_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void fetchInquiries()}
            aria-label="Refresh inquiries"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span>Loading inquiries...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            No inquiries match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Client</th>
                  <th className="px-5 py-3.5 font-semibold">Project Type</th>
                  <th className="px-5 py-3.5 font-semibold">Budget</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.email} · {item.phone}
                      </div>
                      {item.companyName && (
                        <div className="text-xs text-indigo-600 dark:text-indigo-400">
                          {item.companyName}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                      <div>{item.projectType}</div>
                      {item.deadline && (
                        <div className="text-xs text-slate-500">
                          Timeline: {item.deadline}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {item.budget || "Not specified"}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={item.status}
                        disabled={busyId === item._id}
                        aria-label={`Update status for ${item.name}`}
                        onChange={(e) =>
                          void handleStatusChange(
                            item._id,
                            e.target.value as InquiryStatus
                          )
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold outline-none ${STATUS_BADGE_MAP[item.status]}`}
                      >
                        {INQUIRY_STATUSES.map((st) => (
                          <option
                            key={st}
                            value={st}
                            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                          >
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(item)}
                          aria-label={`View inquiry from ${item.name}`}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item._id}
                          onClick={() => void handleDelete(item._id)}
                          aria-label={`Delete inquiry from ${item.name}`}
                          className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Details Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedInquiry.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedInquiry.email} · {selectedInquiry.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-900">
                <div>
                  <span className="block text-xs text-slate-500">Project Type</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {selectedInquiry.projectType}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Budget</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {selectedInquiry.budget || "Not specified"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Company</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {selectedInquiry.companyName || "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Deadline</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {selectedInquiry.deadline || "Flexible"}
                  </span>
                </div>
              </div>

              {selectedInquiry.technologies?.length > 0 && (
                <div>
                  <span className="text-xs font-semibold uppercase text-slate-500">
                    Technologies
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedInquiry.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Description
                </span>
                <p className="mt-1.5 whitespace-pre-line rounded-xl border border-slate-200 p-3.5 leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {selectedInquiry.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

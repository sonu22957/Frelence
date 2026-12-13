"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { projectCreateSchema } from "@/lib/schemas";
import type { ProjectItem, ProjectsApiResponse } from "@/types/project";

interface ProjectTableProps {
  initialProjects?: ProjectItem[];
  onDataChange?: (projects: ProjectItem[]) => void;
}

const projectFormSchema = projectCreateSchema.extend({
  technologiesText: z.string().optional().default(""),
});

type ProjectFormValues = z.input<typeof projectFormSchema>;

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function ProjectTable({
  initialProjects,
  onDataChange,
}: ProjectTableProps) {
  const [projects, setProjects] = useState<ProjectItem[]>(
    initialProjects ?? []
  );
  const [loading, setLoading] = useState<boolean>(!initialProjects);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null
  );
  const [slugTouched, setSlugTouched] = useState(false);

  const syncList = useCallback(
    (nextList: ProjectItem[]) => {
      setProjects(nextList);
      onDataChange?.(nextList);
    },
    [onDataChange]
  );

  const loadFromServer = useCallback(async () => {
    const response = await fetch("/api/projects?all=true", {
      credentials: "include",
      cache: "no-store",
    });
    const result = (await response.json()) as ProjectsApiResponse;

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to fetch projects");
    }

    return result.data ?? [];
  }, []);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadFromServer();
      syncList(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [loadFromServer, syncList]);

  useEffect(() => {
    if (initialProjects) return;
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
            err instanceof Error ? err.message : "Failed to load projects"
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
  }, [initialProjects, loadFromServer, syncList]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      category: "",
      image: "",
      liveUrl: "",
      githubUrl: "",
      featured: false,
      published: false,
      technologies: [],
      technologiesText: "",
    },
  });

  const openCreateModal = () => {
    setEditingProject(null);
    setSlugTouched(false);
    reset({
      title: "",
      slug: "",
      description: "",
      category: "",
      image: "",
      liveUrl: "",
      githubUrl: "",
      featured: false,
      published: false,
      technologies: [],
      technologiesText: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (project: ProjectItem) => {
    setEditingProject(project);
    setSlugTouched(true);
    reset({
      title: project.title,
      slug: project.slug,
      description: project.description,
      category: project.category,
      image: project.image,
      liveUrl: project.liveUrl ?? "",
      githubUrl: project.githubUrl ?? "",
      featured: project.featured,
      published: project.published,
      technologies: project.technologies ?? [],
      technologiesText: (project.technologies ?? []).join(", "),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ProjectFormValues) => {
    setError(null);

    const technologies = (values.technologiesText ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: values.title,
      slug: values.slug,
      description: values.description,
      category: values.category,
      image: values.image,
      liveUrl: values.liveUrl ?? "",
      githubUrl: values.githubUrl ?? "",
      featured: Boolean(values.featured),
      published: Boolean(values.published),
      technologies,
    };

    try {
      const endpoint = editingProject
        ? `/api/projects/${editingProject._id}`
        : "/api/projects";
      const method = editingProject ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: ProjectItem;
      };

      if (!response.ok || !result.success || !result.data) {
        setError(result.message || "Failed to save project");
        return;
      }

      if (editingProject) {
        syncList(
          projects.map((p) => (p._id === editingProject._id ? result.data! : p))
        );
      } else {
        syncList([result.data, ...projects]);
      }

      setModalOpen(false);
    } catch {
      setError("Network error while saving project");
    }
  };

  const toggleFlag = async (
    project: ProjectItem,
    field: "published" | "featured"
  ) => {
    setBusyId(project._id);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${project._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ [field]: !project[field] }),
      });

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: ProjectItem;
      };

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Failed to update project");
      }

      syncList(
        projects.map((p) => (p._id === project._id ? result.data! : p))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update project"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this project permanently?")) return;

    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete project");
      }

      syncList(projects.filter((p) => p._id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete project"
      );
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.slug.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
  }, [projects, search]);

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, slug, or category..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchProjects()}
            aria-label="Refresh projects"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add Project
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
            <span>Loading projects...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects found. Click &ldquo;Add Project&rdquo; to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Project</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Featured</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((project) => (
                  <tr
                    key={project._id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {project.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        /{project.slug}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                      {project.category}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={busyId === project._id}
                        onClick={() => void toggleFlag(project, "published")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          project.published
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {project.published ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                        {project.published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={busyId === project._id}
                        onClick={() => void toggleFlag(project, "featured")}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          project.featured
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${project.featured ? "fill-current" : ""}`}
                        />
                        {project.featured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          aria-label={`Edit ${project.title}`}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === project._id}
                          onClick={() => void handleDelete(project._id)}
                          aria-label={`Delete ${project.title}`}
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

      {/* Create / Edit Project Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingProject ? "Edit Project" : "Add New Project"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-5 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Title *
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    {...register("title", {
                      onChange: (e) => {
                        if (!slugTouched && !editingProject) {
                          setValue("slug", toSlug(e.target.value), {
                            shouldValidate: true,
                          });
                        }
                      },
                    })}
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Slug *
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    {...register("slug", {
                      onChange: () => setSlugTouched(true),
                    })}
                  />
                  {errors.slug && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.slug.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category *
                  </label>
                  <input
                    type="text"
                    placeholder="SaaS / E-Commerce / Web App"
                    className={inputClass}
                    {...register("category")}
                  />
                  {errors.category && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Image URL / Path *
                  </label>
                  <input
                    type="text"
                    placeholder="/projects/demo.png"
                    className={inputClass}
                    {...register("image")}
                  />
                  {errors.image && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.image.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Live URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com"
                    className={inputClass}
                    {...register("liveUrl")}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    className={inputClass}
                    {...register("githubUrl")}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Technologies (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Next.js, TypeScript, MongoDB, Tailwind CSS"
                  className={inputClass}
                  {...register("technologiesText")}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Description *
                </label>
                <textarea
                  rows={4}
                  className={inputClass}
                  {...register("description")}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-rose-500">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    {...register("published")}
                  />
                  Published
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    {...register("featured")}
                  />
                  Featured
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingProject ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

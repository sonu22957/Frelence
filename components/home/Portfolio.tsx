"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Code2,
  ExternalLink,
  FolderGit2,
  ImageOff,
  Loader2,
  Star,
} from "lucide-react";
import type { ProjectItem, ProjectsApiResponse } from "@/types/project";

interface PortfolioProps {
  initialProjects?: ProjectItem[];
  featuredOnly?: boolean;
  limit?: number;
}

export default function Portfolio({
  initialProjects,
  featuredOnly = false,
  limit,
}: PortfolioProps) {
  const [projects, setProjects] = useState<ProjectItem[]>(
    initialProjects ?? []
  );
  const [loading, setLoading] = useState<boolean>(!initialProjects);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialProjects) return;

    let active = true;

    async function loadProjects() {
      try {
        const query = featuredOnly ? "?featured=true" : "";
        const response = await fetch(`/api/projects${query}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load projects");
        }

        const result = (await response.json()) as ProjectsApiResponse;
        if (!active) return;

        if (result.success && Array.isArray(result.data)) {
          setProjects(result.data);
          setError(null);
        } else {
          setError(result.message || "Unable to load projects");
        }
      } catch {
        if (active) {
          setError("Unable to load portfolio projects right now.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      active = false;
    };
  }, [featuredOnly, initialProjects]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    const filtered =
      selectedCategory === "All"
        ? projects
        : projects.filter((p) => p.category === selectedCategory);

    return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
  }, [limit, projects, selectedCategory]);

  return (
    <section className="bg-white py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Portfolio
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Selected Work & Case Studies
            </h2>
            <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
              Real-world web platforms, dashboards, and APIs built for speed and
              long-term reliability.
            </p>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    selectedCategory === category
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading && (
          <div className="mt-14 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span>Loading projects...</span>
          </div>
        )}

        {!loading && error && (
          <div className="mt-12 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        {!loading && !error && visibleProjects.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-800">
            <FolderGit2 className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Projects Coming Soon
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Published case studies will appear here once added in the admin
              dashboard.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Discuss Your Project
            </Link>
          </div>
        )}

        {!loading && !error && visibleProjects.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, index) => {
              const hasBrokenImage = Boolean(brokenImages[project._id]);
              return (
                <motion.article
                  key={project._id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-900">
                    {!hasBrokenImage && project.image ? (
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        unoptimized
                        className="object-cover"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [project._id]: true,
                          }))
                        }
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <ImageOff className="h-8 w-8" />
                      </div>
                    )}

                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <span className="rounded-lg bg-slate-950/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                        {project.category}
                      </span>
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/90 px-2 py-1 text-xs font-semibold text-slate-950">
                          <Star className="h-3 w-3 fill-current" />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {project.description}
                    </p>

                    {project.technologies?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live Demo
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          Source Code
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

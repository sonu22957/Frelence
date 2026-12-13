"use client";

import { motion } from "framer-motion";

const TECH_GROUPS = [
  {
    category: "Frontend & UI",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "React Hook Form",
    ],
  },
  {
    category: "Backend & APIs",
    items: [
      "Node.js",
      "Express",
      "Next.js Route Handlers",
      "REST APIs",
      "JWT Auth",
      "Zod Validation",
    ],
  },
  {
    category: "Database & Cloud",
    items: [
      "MongoDB",
      "Mongoose",
      "PostgreSQL",
      "Vercel",
      "Docker",
      "GitHub Actions",
    ],
  },
];

export default function Technologies() {
  return (
    <section className="bg-white py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Tech Stack
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Modern Tools Chosen for Reliability
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            Battle-tested frameworks and cloud services that keep development
            fast and production deployments predictable.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TECH_GROUPS.map((group, index) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {group.category}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

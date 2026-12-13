"use client";

import { motion } from "framer-motion";
import { Compass, Code, Rocket, Wrench } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: Compass,
    title: "Discovery & Scope",
    description:
      "We clarify your business goals, user flows, timeline, and technical requirements into an actionable roadmap.",
  },
  {
    step: "02",
    icon: Wrench,
    title: "Architecture & UI",
    description:
      "I design clean data models, API contracts, and responsive component layouts before heavy implementation begins.",
  },
  {
    step: "03",
    icon: Code,
    title: "Agile Build & Demos",
    description:
      "Iterative sprints with regular staging previews so you can test features and give feedback early.",
  },
  {
    step: "04",
    icon: Rocket,
    title: "Launch & Support",
    description:
      "Production deployment, environment checks, documentation, and post-launch support for smooth scaling.",
  },
];

export default function Process() {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Process
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            How We Ship Together
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            A structured four-step workflow that keeps scope, quality, and
            timelines predictable.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-2xl font-extrabold text-slate-200 dark:text-slate-800">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

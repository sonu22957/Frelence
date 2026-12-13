import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Portfolio from "@/components/home/Portfolio";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Explore delivered web applications, SaaS dashboards, e-commerce builds, and backend platforms.",
};

export default function PortfolioPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-slate-950 py-16 text-white dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Portfolio
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Delivered Projects & Case Studies
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Browse published work across web apps, dashboards, APIs, and custom
            digital products.
          </p>
        </div>
      </section>

      <Portfolio />

      <section className="border-t border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Want Something Similar Built for Your Brand?
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Tell me what you need and we can plan out scope, timeline, and
            milestones.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Start Your Project
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

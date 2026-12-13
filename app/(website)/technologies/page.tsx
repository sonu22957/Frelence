import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Technologies from "@/components/home/Technologies";
import Services from "@/components/home/Services";

export const metadata: Metadata = {
  title: "Technologies",
  description:
    "Modern frontend, backend, database, and cloud technologies used across freelance projects.",
};

export default function TechnologiesPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-slate-950 py-16 text-white dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Technologies
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Proven Stack for Speed & Scale
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            TypeScript-first tooling across UI, APIs, and databases so your
            product stays fast and maintainable.
          </p>
        </div>
      </section>

      <Technologies />
      <Services />

      <section className="bg-white py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Have a Preferred Stack?
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Share the tools your team already uses or let me recommend the best
            fit.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Discuss Architecture
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

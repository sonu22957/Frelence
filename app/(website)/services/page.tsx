import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Services from "@/components/home/Services";
import Process from "@/components/home/Process";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Full-stack web apps, custom SaaS dashboards, REST APIs, and database architecture services.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-slate-950 py-16 text-white dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Services
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Full-Stack Development Services
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Practical, production-grade software tailored to your business
            workflow, customers, and growth stage.
          </p>
        </div>
      </section>

      <Services />
      <Process />

      <section className="bg-white py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Need a Custom Scope or Estimate?
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Submit your project requirements and get a tailored roadmap.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Start an Inquiry
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

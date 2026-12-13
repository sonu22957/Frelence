import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import About from "@/components/home/About";
import Process from "@/components/home/Process";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about my full-stack engineering approach, architecture standards, and delivery workflow.",
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-slate-950 py-16 text-white dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            About
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Engineering Reliable Digital Products
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Focused on clean full-stack architecture, fast user experiences, and
            transparent collaboration from kickoff to launch.
          </p>
        </div>
      </section>

      <About />
      <Process />

      <section className="bg-white py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Ready to Start Building?
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Tell me about your product goals and I will help map out the fastest
            path to launch.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Get in Touch
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

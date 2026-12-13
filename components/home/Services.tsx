"use client";

import { motion } from "framer-motion";
import {
  Database,
  Gauge,
  Globe,
  Layers,
  Server,
  ShoppingCart,
} from "lucide-react";

const SERVICES = [
  {
    icon: Globe,
    title: "Full-Stack Web Applications",
    description:
      "End-to-end Next.js and React web apps engineered with responsive UI, authentication, and database persistence.",
  },
  {
    icon: Layers,
    title: "Custom SaaS & Admin Dashboards",
    description:
      "Role-based admin portals, analytics views, and internal workflow tools tailored to your business operations.",
  },
  {
    icon: ShoppingCart,
    title: "E-Commerce & Payment Flows",
    description:
      "High-converting storefronts, cart/checkout pipelines, and Stripe/Razorpay payment webhook integrations.",
  },
  {
    icon: Server,
    title: "REST API & Backend Systems",
    description:
      "Secure Node.js APIs with Zod validation, JWT authentication, rate-safe handlers, and clean documentation.",
  },
  {
    icon: Database,
    title: "Database Design & Migrations",
    description:
      "Well-indexed MongoDB and PostgreSQL schemas built for fast queries and reliable production scaling.",
  },
  {
    icon: Gauge,
    title: "Performance & UI Modernization",
    description:
      "Speed audits, legacy codebase upgrades, and accessible Tailwind CSS redesigns that boost conversion.",
  },
];

export default function Services() {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Services
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            What I Can Build For You
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            Focused full-stack services designed to take your product from
            concept to dependable production launch.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.38, delay: index * 0.06 }}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-950 dark:hover:border-indigo-500/50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {service.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Plus, Send, X } from "lucide-react";
import { inquiryCreateSchema } from "@/lib/schemas";
import type { InquiryFormInput } from "@/types/inquiry";

const PROJECT_TYPES = [
  "Full-Stack Web App",
  "SaaS / Admin Dashboard",
  "E-Commerce Platform",
  "REST API / Backend",
  "Landing Page / Portfolio",
  "Other",
];

const BUDGET_RANGES = [
  "Under $1,000",
  "$1,000 - $3,000",
  "$3,000 - $7,500",
  "$7,500+",
  "Flexible / Discuss",
];

const SUGGESTED_TECHS = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "MongoDB",
  "PostgreSQL",
  "Tailwind CSS",
  "Stripe",
];

export default function InquiryForm() {
  const [customTech, setCustomTech] = useState("");
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormInput>({
    resolver: zodResolver(inquiryCreateSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      companyName: "",
      projectType: "",
      description: "",
      technologies: [],
      budget: "",
      deadline: "",
    },
  });

  const selectedTechs =
    useWatch({
      control,
      name: "technologies",
    }) ?? [];

  const toggleTech = (tech: string) => {
    const exists = selectedTechs.includes(tech);
    const updated = exists
      ? selectedTechs.filter((item) => item !== tech)
      : [...selectedTechs, tech];
    setValue("technologies", updated, { shouldValidate: true });
  };

  const addCustomTech = () => {
    const trimmed = customTech.trim();
    if (!trimmed) return;
    if (!selectedTechs.includes(trimmed)) {
      setValue("technologies", [...selectedTechs, trimmed], {
        shouldValidate: true,
      });
    }
    setCustomTech("");
  };

  const onSubmit = async (values: InquiryFormInput) => {
    setSubmitStatus(null);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        setSubmitStatus({
          type: "error",
          message:
            result.message || "Could not submit your inquiry. Please try again.",
        });
        return;
      }

      setSubmitStatus({
        type: "success",
        message:
          result.message ||
          "Inquiry submitted successfully! I will get back to you within 24 hours.",
      });
      reset();
    } catch {
      setSubmitStatus({
        type: "error",
        message: "Network error while submitting inquiry. Please try again.",
      });
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-950"
    >
      {submitStatus && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            submitStatus.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {submitStatus.type === "success" && (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <span>{submitStatus.message}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="inquiry-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Full Name *
          </label>
          <input
            id="inquiry-name"
            type="text"
            placeholder="John Doe"
            className={inputClass}
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Email Address *
          </label>
          <input
            id="inquiry-email"
            type="email"
            placeholder="you@company.com"
            className={inputClass}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-phone"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Phone / WhatsApp *
          </label>
          <input
            id="inquiry-phone"
            type="tel"
            placeholder="+91 98765 43210"
            className={inputClass}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-rose-500">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-company"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Company / Brand (Optional)
          </label>
          <input
            id="inquiry-company"
            type="text"
            placeholder="Acme Labs"
            className={inputClass}
            {...register("companyName")}
          />
        </div>

        <div>
          <label
            htmlFor="inquiry-project-type"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Project Type *
          </label>
          <select
            id="inquiry-project-type"
            className={inputClass}
            {...register("projectType")}
          >
            <option value="">Select project type</option>
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.projectType && (
            <p className="mt-1 text-xs text-rose-500">
              {errors.projectType.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="inquiry-budget"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Estimated Budget
          </label>
          <select
            id="inquiry-budget"
            className={inputClass}
            {...register("budget")}
          >
            <option value="">Select budget range</option>
            {BUDGET_RANGES.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiry-deadline"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Target Timeline / Deadline
        </label>
        <input
          id="inquiry-deadline"
          type="text"
          placeholder="e.g. 4 weeks / End of next month"
          className={inputClass}
          {...register("deadline")}
        />
      </div>

      <div>
        <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Preferred Technologies
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SUGGESTED_TECHS.map((tech) => {
            const active = selectedTechs.includes(tech);
            return (
              <button
                key={tech}
                type="button"
                onClick={() => toggleTech(tech)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {tech}
              </button>
            );
          })}
          {selectedTechs
            .filter((tech) => !SUGGESTED_TECHS.includes(tech))
            .map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => toggleTech(tech)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white"
              >
                {tech}
                <X className="h-3 w-3" />
              </button>
            ))}
        </div>

        <div className="mt-2.5 flex gap-2">
          <input
            type="text"
            value={customTech}
            onChange={(e) => setCustomTech(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomTech();
              }
            }}
            placeholder="Add another technology..."
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={addCustomTech}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="inquiry-description"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Project Details *
        </label>
        <textarea
          id="inquiry-description"
          rows={5}
          placeholder="Tell me about your goals, key features, and anything else helpful..."
          className={inputClass}
          {...register("description")}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-rose-500">
            {errors.description.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Inquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Inquiry
          </>
        )}
      </button>
    </form>
  );
}

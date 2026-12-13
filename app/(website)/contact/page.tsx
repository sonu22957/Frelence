import type { Metadata } from "next";
import { Clock, Mail, MapPin, ShieldCheck } from "lucide-react";
import InquiryForm from "@/components/forms/InquiryForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Submit a project inquiry with your requirements, preferred tech stack, and timeline.",
};

const CONTACT_HIGHLIGHTS = [
  {
    icon: Clock,
    title: "Fast Response",
    detail: "Replies within 24 hours with next steps.",
  },
  {
    icon: ShieldCheck,
    title: "Clear Scope & Pricing",
    detail: "Transparent milestones before work begins.",
  },
  {
    icon: Mail,
    title: "Direct Email",
    detail: "hello@myfrelence.dev",
  },
  {
    icon: MapPin,
    title: "Availability",
    detail: "India · Worldwide Remote Collaboration",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-slate-950 py-16 text-white dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Contact
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Start a Conversation About Your Project
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Fill out the project inquiry form below and I will respond with an
            initial technical assessment and timeline.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-16 dark:bg-slate-900/30">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              What Happens Next?
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Once you submit your inquiry, I review your goals and tech
              preferences and send back concrete questions or schedule a brief
              discovery call.
            </p>

            <div className="space-y-3 pt-2">
              {CONTACT_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2">
            <InquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}

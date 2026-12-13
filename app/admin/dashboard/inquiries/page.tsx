import InquiryTable from "@/components/admin/InquiryTable";

export default function AdminInquiriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Client Inquiries
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track project inquiries, update pipeline statuses, and inspect full
          client briefs.
        </p>
      </div>

      <InquiryTable />
    </div>
  );
}

import ProjectTable from "@/components/admin/ProjectTable";

export default function AdminProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Portfolio Projects
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Create, edit, publish, and feature projects shown on your public
          portfolio.
        </p>
      </div>

      <ProjectTable />
    </div>
  );
}

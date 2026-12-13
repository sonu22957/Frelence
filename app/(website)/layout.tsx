import { Suspense, type ReactNode } from "react";
import { cacheLife } from "next/cache";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const year = await getCurrentYear();

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-slate-950">
      <Suspense
        fallback={
          <div className="h-16 border-b border-slate-200 dark:border-slate-800" />
        }
      >
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer year={year} />
    </div>
  );
}

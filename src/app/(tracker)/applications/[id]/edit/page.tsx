import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApplicationForm } from "@/components/application-form";
import { DetailSkeleton } from "@/components/skeletons";
import { getCurrentUser } from "@/lib/current-user";
import { getApplicationForUser } from "@/lib/data";
import { toDateInputValue } from "@/lib/dates";

export const metadata: Metadata = { title: "Edit application" };

export default function EditApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <EditApplication params={params} />
    </Suspense>
  );
}

async function EditApplication({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const application = await getApplicationForUser(user.id, id);
  if (!application) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <Link href={`/applications/${application.id}`} className="text-sm text-muted hover:text-ink">
          ← {application.company}
        </Link>
        <h1 className="mt-3 font-serif text-4xl tracking-tight">Edit application</h1>
      </div>
      <div className="rounded-3xl border border-line bg-card p-5 sm:p-7">
        <ApplicationForm
          mode="edit"
          applicationId={application.id}
          values={{
            company: application.company,
            role: application.role,
            jobUrl: application.jobUrl ?? "",
            location: application.location ?? "",
            salaryMin: application.salaryMin?.toString() ?? "",
            salaryMax: application.salaryMax?.toString() ?? "",
            status: application.status,
            dateApplied: toDateInputValue(application.dateApplied),
            notes: application.notes ?? "",
          }}
        />
      </div>
    </div>
  );
}

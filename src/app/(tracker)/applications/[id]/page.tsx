import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { deleteApplication } from "@/app/actions/applications";
import { ButtonLink } from "@/components/button";
import { ConfirmButton } from "@/components/confirm-button";
import { InterviewSection, type InterviewView } from "@/components/interview-section";
import { DetailSkeleton } from "@/components/skeletons";
import { StatusBadge } from "@/components/status-badge";
import { getCurrentUser } from "@/lib/current-user";
import { getApplicationForUser } from "@/lib/data";
import { relativeDayLabel } from "@/lib/dates";
import { formatDateTimeUTC, formatDateUTC, formatSalary } from "@/lib/format";

export const metadata: Metadata = { title: "Application" };

export default function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ApplicationDetail params={params} />
    </Suspense>
  );
}

async function ApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await params;
  const application = await getApplicationForUser(user.id, id);
  if (!application) notFound();

  const now = new Date();
  const interviews: InterviewView[] = application.interviews.map((interview) => ({
    id: interview.id,
    scheduledAt: interview.scheduledAt.toISOString(),
    fallback: formatDateTimeUTC(interview.scheduledAt),
    type: interview.type,
    notes: interview.notes,
    outcome: interview.outcome,
    upcoming: interview.scheduledAt.getTime() >= now.getTime(),
    relative: relativeDayLabel(interview.scheduledAt, now),
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href="/applications" className="text-sm text-muted hover:text-ink">
          ← Applications
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-4xl tracking-tight">{application.company}</h1>
              <StatusBadge status={application.status} />
            </div>
            <p className="mt-2 text-lg text-muted">{application.role}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ButtonLink href={`/applications/${application.id}/edit`} variant="secondary">
              Edit
            </ButtonLink>
            <ConfirmButton
              label="Delete"
              confirmLabel="Delete application"
              pendingLabel="Deleting…"
              onConfirm={deleteApplication.bind(null, application.id)}
            />
          </div>
        </div>
      </div>

      <dl className="grid gap-4 rounded-3xl border border-line bg-card p-5 sm:grid-cols-2 sm:p-6">
        <Fact label="Location" value={application.location || "Not set"} />
        <Fact label="Salary" value={formatSalary(application.salaryMin, application.salaryMax)} />
        <Fact
          label="Date applied"
          value={application.dateApplied ? formatDateUTC(application.dateApplied) : "Not applied"}
        />
        <Fact
          label="Job link"
          value={
            application.jobUrl ? (
              <a href={application.jobUrl} target="_blank" rel="noreferrer" className="text-spruce underline-offset-2 hover:underline">
                Open listing
              </a>
            ) : (
              "Not set"
            )
          }
        />
      </dl>

      <section className="rounded-3xl border border-line bg-card p-5 sm:p-6">
        <h2 className="font-serif text-2xl tracking-tight">Notes</h2>
        <p className="mt-3 text-sm leading-7 whitespace-pre-wrap text-muted">
          {application.notes || "No notes yet."}
        </p>
      </section>

      <InterviewSection applicationId={application.id} interviews={interviews} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}

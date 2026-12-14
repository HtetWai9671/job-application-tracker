import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ActivityChart } from "@/components/activity-chart";
import { ButtonLink } from "@/components/button";
import { DashboardSkeleton } from "@/components/skeletons";
import { StatusBadge } from "@/components/status-badge";
import { LocalDateTime } from "@/components/local-datetime";
import { APPLICATION_STATUSES, INTERVIEW_LABEL } from "@/lib/constants";
import { getCurrentUser } from "@/lib/current-user";
import { getDashboardData } from "@/lib/data";
import { relativeDayLabel } from "@/lib/dates";
import { firstName, formatDateTimeUTC, formatRate } from "@/lib/format";
import { applicationsByWeek, countByStatus, interviewRate, responseRate } from "@/lib/stats";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getCurrentUser();
  const { applications, upcoming } = await getDashboardData(user.id);
  const counts = countByStatus(applications.map((application) => application.status));
  const total = applications.length;
  const response = responseRate(applications.map((application) => application.status));
  const interviews = interviewRate(
    applications.map((application) => ({
      status: application.status,
      interviewCount: application._count.interviews,
    })),
  );
  const buckets = applicationsByWeek(
    applications.flatMap((application) => (application.dateApplied ? [application.dateApplied] : [])),
    new Date(),
  );
  const recentTotal = buckets.reduce((sum, bucket) => sum + bucket.count, 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl tracking-tight">Welcome back, {firstName(user.name)}.</h1>
          <p className="mt-2 text-muted">
            {total === 0
              ? "Add your first role to see how the search is moving."
              : `${total} application${total === 1 ? "" : "s"} on your list.`}
          </p>
        </div>
        <ButtonLink href="/applications/new">New application</ButtonLink>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {APPLICATION_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/applications?status=${status}`}
            className="rounded-2xl border border-line bg-card px-4 py-4 transition hover:border-spruce/40"
          >
            <StatusBadge status={status} />
            <p className="mt-3 font-serif text-3xl tabular-nums">{counts[status]}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <RateCard
          title="Response rate"
          value={formatRate(response)}
          hint="Submitted applications that reached Interviewing, Offer, or Rejected. Wishlist is left out."
        />
        <RateCard
          title="Interview rate"
          value={formatRate(interviews)}
          hint="Submitted applications with at least one interview logged."
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-3xl border border-line bg-card p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl tracking-tight">Applications over time</h2>
            <p className="text-sm text-muted">{recentTotal} in 12 weeks</p>
          </div>
          <div className="mt-4">
            <ActivityChart buckets={buckets} />
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <h2 className="font-serif text-2xl tracking-tight">Upcoming</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm leading-6 text-muted">
              No interviews on the calendar. Open an application and log the next round.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {upcoming.map((interview) => (
                <li key={interview.id}>
                  <Link
                    href={`/applications/${interview.application.id}`}
                    className="block rounded-2xl bg-paper px-3 py-3 transition hover:bg-wash"
                  >
                    <p className="text-xs font-medium tracking-wide text-copper uppercase">
                      {relativeDayLabel(interview.scheduledAt, new Date())} · {INTERVIEW_LABEL[interview.type]}
                    </p>
                    <p className="mt-1 font-medium">{interview.application.company}</p>
                    <p className="text-sm text-muted">{interview.application.role}</p>
                    <p className="mt-1 text-sm text-muted">
                      <LocalDateTime
                        iso={interview.scheduledAt.toISOString()}
                        fallback={formatDateTimeUTC(interview.scheduledAt)}
                      />
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function RateCard({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-5 py-4">
      <p className="text-sm text-muted">{title}</p>
      <p className="mt-1 font-serif text-4xl tracking-tight">{value}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{hint}</p>
    </div>
  );
}

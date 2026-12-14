import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ButtonLink } from "@/components/button";
import { ListSkeleton } from "@/components/skeletons";
import { StatusBadge } from "@/components/status-badge";
import { APPLICATION_STATUSES, PAGE_SIZE, SORT_LABEL, SORTS, STATUS_LABEL } from "@/lib/constants";
import { getCurrentUser } from "@/lib/current-user";
import { listApplications } from "@/lib/data";
import { formatDateUTC, formatSalary } from "@/lib/format";
import { applicationsHref, parseListQuery, type ListQuery, type StatusFilter } from "@/lib/list-query";

export const metadata: Metadata = { title: "Applications" };

type Search = {
  q?: string | string[];
  status?: string | string[];
  sort?: string | string[];
  page?: string | string[];
  deleted?: string | string[];
};

export default function ApplicationsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ApplicationsContent searchParams={searchParams} />
    </Suspense>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function ApplicationsContent({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await getCurrentUser();
  const raw = await searchParams;
  const query = parseListQuery({
    q: one(raw.q),
    status: one(raw.status),
    sort: one(raw.sort),
    page: one(raw.page),
  });
  const deleted = one(raw.deleted) === "1";
  const { applications, total, page, pages } = await listApplications(user.id, query);
  const filtersActive = query.q !== "" || query.status !== "ALL" || query.sort !== "newest";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl tracking-tight">Applications</h1>
          <p className="mt-2 text-muted">
            {total === 0 && !filtersActive
              ? "Nothing here yet."
              : `${total} matching ${total === 1 ? "role" : "roles"}.`}
          </p>
        </div>
        <ButtonLink href="/applications/new">New application</ButtonLink>
      </div>

      {deleted ? (
        <p role="status" className="rounded-2xl border border-spruce/20 bg-spruce/5 px-4 py-3 text-sm text-spruce">
          Application deleted.
        </p>
      ) : null}

      <form action="/applications" className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex-1">
            <span className="sr-only">Search</span>
            <input
              name="q"
              defaultValue={query.q}
              placeholder="Search company, role, or location"
              className="w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-spruce focus:ring-2 focus:ring-spruce/15"
            />
          </label>
          <label>
            <span className="sr-only">Sort</span>
            <select
              name="sort"
              defaultValue={query.sort}
              className="h-[42px] w-full rounded-xl border border-line bg-paper px-3 text-sm outline-none focus:border-spruce sm:w-48"
            >
              {SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  {SORT_LABEL[sort]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="h-[42px] rounded-full bg-spruce px-4 text-sm font-medium text-paper hover:bg-spruce-dark"
          >
            Search
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip query={query} status="ALL" label="All" />
          {APPLICATION_STATUSES.map((status) => (
            <FilterChip key={status} query={query} status={status} label={STATUS_LABEL[status]} />
          ))}
        </div>
      </form>

      {applications.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <h2 className="font-serif text-2xl">
            {filtersActive ? "No applications match" : "Start with one role"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            {filtersActive
              ? "Try another status, or clear the search."
              : "Add a company you are curious about. You can keep it on the wishlist until you apply."}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {filtersActive ? (
              <ButtonLink href="/applications" variant="secondary">
                Clear filters
              </ButtonLink>
            ) : (
              <ButtonLink href="/applications/new">Add an application</ButtonLink>
            )}
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {applications.map((application) => (
            <li key={application.id}>
              <Link
                href={`/applications/${application.id}`}
                className="grid gap-3 rounded-2xl border border-line bg-card p-4 transition hover:border-spruce/40 sm:grid-cols-[1.4fr_0.8fr_auto] sm:items-center"
              >
                <div>
                  <p className="font-serif text-2xl tracking-tight">{application.company}</p>
                  <p className="text-sm text-muted">{application.role}</p>
                </div>
                <div className="text-sm text-muted">
                  <p>{application.location || "Location not set"}</p>
                  <p>{application.dateApplied ? formatDateUTC(application.dateApplied) : "Not applied"}</p>
                  <p>{formatSalary(application.salaryMin, application.salaryMax)}</p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <StatusBadge status={application.status} />
                  <p className="text-xs text-muted">
                    {application._count.interviews} interview{application._count.interviews === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-sm">
          <p className="text-muted">
            Page {page} of {pages}
          </p>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link className="rounded-full border border-line bg-card px-3 py-1.5" href={applicationsHref({ ...query, page: page - 1 })}>
                Previous
              </Link>
            ) : null}
            {page < pages ? (
              <Link className="rounded-full border border-line bg-card px-3 py-1.5" href={applicationsHref({ ...query, page: page + 1 })}>
                Next
              </Link>
            ) : null}
          </div>
          <p className="sr-only">{PAGE_SIZE} per page</p>
        </nav>
      ) : null}
    </div>
  );
}

function FilterChip({ query, status, label }: { query: ListQuery; status: StatusFilter; label: string }) {
  const active = query.status === status;
  return (
    <Link
      href={applicationsHref({ ...query, status, page: 1 })}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "rounded-full bg-spruce px-3 py-1.5 text-sm text-paper"
          : "rounded-full bg-wash px-3 py-1.5 text-sm text-ink hover:bg-line"
      }
    >
      {label}
    </Link>
  );
}

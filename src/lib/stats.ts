import type { ApplicationStatus } from "@/lib/constants";

export type StatusCounts = Record<ApplicationStatus, number>;

export function emptyStatusCounts(): StatusCounts {
  return {
    WISHLIST: 0,
    APPLIED: 0,
    INTERVIEWING: 0,
    OFFER: 0,
    REJECTED: 0,
  };
}

export function countByStatus(statuses: ApplicationStatus[]): StatusCounts {
  const counts = emptyStatusCounts();
  for (const status of statuses) counts[status] += 1;
  return counts;
}

const RESPONDED = new Set<ApplicationStatus>(["INTERVIEWING", "OFFER", "REJECTED"]);

/**
 * Share of submitted applications that received a response.
 * Wishlist is excluded (nothing was sent). Applied is still waiting.
 * Interviewing, Offer, and Rejected count as a response.
 */
export function responseRate(statuses: ApplicationStatus[]): number | null {
  const submitted = statuses.filter((status) => status !== "WISHLIST");
  if (submitted.length === 0) return null;
  const responded = submitted.filter((status) => RESPONDED.has(status)).length;
  return responded / submitted.length;
}

/**
 * Share of submitted applications that have at least one interview logged.
 * Status alone does not count: a rejection with no interview is a response,
 * not an interview.
 */
export function interviewRate(
  rows: { status: ApplicationStatus; interviewCount: number }[],
): number | null {
  const submitted = rows.filter((row) => row.status !== "WISHLIST");
  if (submitted.length === 0) return null;
  const interviewed = submitted.filter((row) => row.interviewCount > 0).length;
  return interviewed / submitted.length;
}

export type WeekBucket = {
  weekStart: string;
  label: string;
  count: number;
};

function startOfUtcWeek(date: Date): Date {
  const copy = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = copy.getUTCDay();
  const mondayOffset = day === 0 ? 6 : day - 1;
  copy.setUTCDate(copy.getUTCDate() - mondayOffset);
  return copy;
}

const weekLabel = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** Counts applications into Monday-start UTC weeks, ending with the week of `now`. */
export function applicationsByWeek(dates: Date[], now: Date, weeks = 12): WeekBucket[] {
  const end = startOfUtcWeek(now);
  const buckets: WeekBucket[] = [];

  for (let index = weeks - 1; index >= 0; index -= 1) {
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - index * 7);
    buckets.push({
      weekStart: start.toISOString().slice(0, 10),
      label: weekLabel.format(start),
      count: 0,
    });
  }

  const indexByWeek = new Map(buckets.map((bucket, index) => [bucket.weekStart, index]));

  for (const date of dates) {
    const key = startOfUtcWeek(date).toISOString().slice(0, 10);
    const index = indexByWeek.get(key);
    if (index !== undefined) buckets[index].count += 1;
  }

  return buckets;
}

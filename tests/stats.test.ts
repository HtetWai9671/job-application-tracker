import { describe, expect, it } from "vitest";

import { applicationsHref, clampPage, pageCount, parseListQuery } from "@/lib/list-query";
import { parseDateOnly, relativeDayLabel, toDateInputValue } from "@/lib/dates";
import { firstName, formatRate, formatSalary } from "@/lib/format";
import { applicationsByWeek, countByStatus, interviewRate, responseRate } from "@/lib/stats";

describe("rates", () => {
  const statuses = [
    "WISHLIST",
    "WISHLIST",
    "APPLIED",
    "APPLIED",
    "INTERVIEWING",
    "OFFER",
    "REJECTED",
  ] as const;

  it("counts every status, including zeros", () => {
    expect(countByStatus([...statuses])).toEqual({
      WISHLIST: 2,
      APPLIED: 2,
      INTERVIEWING: 1,
      OFFER: 1,
      REJECTED: 1,
    });
  });

  it("ignores wishlist when measuring a response", () => {
    expect(responseRate([...statuses])).toBeCloseTo(3 / 5);
    expect(responseRate(["WISHLIST", "WISHLIST"])).toBeNull();
    expect(responseRate([])).toBeNull();
  });

  it("counts an interview only when one was logged", () => {
    expect(
      interviewRate([
        { status: "WISHLIST", interviewCount: 0 },
        { status: "APPLIED", interviewCount: 0 },
        { status: "REJECTED", interviewCount: 0 },
        { status: "OFFER", interviewCount: 2 },
        { status: "INTERVIEWING", interviewCount: 1 },
      ]),
    ).toBeCloseTo(2 / 4);
    expect(interviewRate([{ status: "WISHLIST", interviewCount: 3 }])).toBeNull();
  });

  it("formats an empty rate as a dash", () => {
    expect(formatRate(null)).toBe("—");
    expect(formatRate(2 / 3)).toBe("67%");
  });
});

describe("applicationsByWeek", () => {
  const now = new Date("2026-12-14T15:00:00.000Z");

  it("buckets dates into the Monday week and drops older ones", () => {
    const buckets = applicationsByWeek(
      [
        new Date("2026-12-14T12:00:00.000Z"),
        new Date("2026-12-13T12:00:00.000Z"),
        new Date("2026-12-07T12:00:00.000Z"),
        new Date("2026-08-01T12:00:00.000Z"),
      ],
      now,
      4,
    );

    expect(buckets).toHaveLength(4);
    expect(buckets.map((bucket) => bucket.count)).toEqual([0, 0, 2, 1]);
    expect(buckets[3]?.weekStart).toBe("2026-12-14");
    expect(buckets[2]?.weekStart).toBe("2026-12-07");
  });
});

describe("list query", () => {
  it("drops unknown filters and caps the search", () => {
    expect(
      parseListQuery({
        q: `  ${"a".repeat(120)}  `,
        status: "HIRED",
        sort: "oldest",
        page: "3",
      }),
    ).toEqual({
      q: "a".repeat(100),
      status: "ALL",
      sort: "oldest",
      page: 3,
    });
  });

  it("builds a stable applications URL", () => {
    expect(applicationsHref()).toBe("/applications");
    expect(applicationsHref({ q: "stripe", status: "OFFER", sort: "updated", page: 2 })).toBe(
      "/applications?q=stripe&status=OFFER&sort=updated&page=2",
    );
  });

  it("paginates empty and overflowing lists", () => {
    expect(pageCount(0, 8)).toBe(1);
    expect(pageCount(8, 8)).toBe(1);
    expect(pageCount(9, 8)).toBe(2);
    expect(clampPage(9, 2)).toBe(2);
  });
});

describe("dates and salary", () => {
  it("rejects impossible calendar dates and round-trips a real one", () => {
    expect(parseDateOnly("2026-02-31")).toBeNull();
    const date = parseDateOnly("2026-12-01");
    expect(date).not.toBeNull();
    expect(toDateInputValue(date)).toBe("2026-12-01");
  });

  it("labels upcoming days from UTC dates", () => {
    const now = new Date("2026-12-14T22:00:00.000Z");
    expect(relativeDayLabel(new Date("2026-12-14T01:00:00.000Z"), now)).toBe("Today");
    expect(relativeDayLabel(new Date("2026-12-15T01:00:00.000Z"), now)).toBe("Tomorrow");
    expect(relativeDayLabel(new Date("2026-12-17T01:00:00.000Z"), now)).toBe("In 3 days");
  });

  it("formats salary ranges without cents", () => {
    expect(formatSalary(null, null)).toBe("Not listed");
    expect(formatSalary(70000, 85000)).toBe("$70,000 – $85,000");
    expect(formatSalary(70000, null)).toBe("$70,000+");
    expect(formatSalary(null, 85000)).toBe("Up to $85,000");
  });

  it("uses the first name when greeting someone", () => {
    expect(firstName("  Alex Rivera ")).toBe("Alex");
    expect(firstName("   ")).toBe("there");
  });
});

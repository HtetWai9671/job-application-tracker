import {
  APPLICATION_STATUSES,
  PAGE_SIZE,
  SORTS,
  type ApplicationStatus,
  type SortKey,
} from "@/lib/constants";

export type StatusFilter = ApplicationStatus | "ALL";

export type ListQuery = {
  q: string;
  status: StatusFilter;
  sort: SortKey;
  page: number;
};

function isStatus(value: string): value is ApplicationStatus {
  return (APPLICATION_STATUSES as readonly string[]).includes(value);
}

function isSort(value: string): value is SortKey {
  return (SORTS as readonly string[]).includes(value);
}

export function parseListQuery(input: {
  q?: string;
  status?: string;
  sort?: string;
  page?: string;
}): ListQuery {
  const q = (input.q ?? "").trim().slice(0, 100);
  const status = input.status && isStatus(input.status) ? input.status : "ALL";
  const sort = input.sort && isSort(input.sort) ? input.sort : "newest";
  const parsedPage = Number(input.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? Math.min(parsedPage, 10_000) : 1;

  return { q, status, sort, page };
}

export function pageCount(total: number, pageSize = PAGE_SIZE): number {
  if (total <= 0 || pageSize <= 0) return 1;
  return Math.ceil(total / pageSize);
}

export function clampPage(page: number, pages: number): number {
  return Math.min(Math.max(page, 1), Math.max(pages, 1));
}

export function applicationsHref(
  query: Partial<Pick<ListQuery, "q" | "status" | "sort" | "page">> & { deleted?: boolean } = {},
): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status && query.status !== "ALL") params.set("status", query.status);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.deleted) params.set("deleted", "1");
  const search = params.toString();
  return search ? `/applications?${search}` : "/applications";
}

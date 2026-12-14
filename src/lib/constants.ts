export const APPLICATION_STATUSES = [
  "WISHLIST",
  "APPLIED",
  "INTERVIEWING",
  "OFFER",
  "REJECTED",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  INTERVIEWING: "Interviewing",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

export const INTERVIEW_TYPES = ["PHONE", "TECHNICAL", "HR", "ONSITE"] as const;

export type InterviewType = (typeof INTERVIEW_TYPES)[number];

export const INTERVIEW_LABEL: Record<InterviewType, string> = {
  PHONE: "Phone",
  TECHNICAL: "Technical",
  HR: "HR",
  ONSITE: "Onsite",
};

export const PAGE_SIZE = 8;

export const SORTS = ["newest", "oldest", "updated"] as const;

export type SortKey = (typeof SORTS)[number];

export const SORT_LABEL: Record<SortKey, string> = {
  newest: "Newest applied",
  oldest: "Oldest applied",
  updated: "Recently updated",
};

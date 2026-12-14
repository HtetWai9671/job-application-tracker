import { z } from "zod";

import { APPLICATION_STATUSES, INTERVIEW_TYPES } from "@/lib/constants";
import { parseDateOnly } from "@/lib/dates";

const httpUrl = z
  .string()
  .trim()
  .max(2000, { error: "Link must be 2000 characters or fewer." })
  .refine(
    (value) => {
      if (value === "") return true;
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    },
    { error: "Enter a full link starting with http:// or https://." },
  );

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters." })
    .max(80, { error: "Name must be 80 characters or fewer." }),
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "Enter a valid email address." }))
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .max(72, { error: "Password must be 72 characters or fewer." })
    .refine((value) => value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value), {
      error: "Use 8–72 characters, with at least one letter and one number.",
    }),
});

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "Enter a valid email address." }))
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(1, { error: "Password is required." })
    .max(72, { error: "Password must be 72 characters or fewer." }),
});

const salary = z.number().int().nonnegative().max(10_000_000).nullable();

export const applicationSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, { error: "Company is required." })
      .max(120, { error: "Company must be 120 characters or fewer." }),
    role: z
      .string()
      .trim()
      .min(1, { error: "Role is required." })
      .max(120, { error: "Role must be 120 characters or fewer." }),
    jobUrl: httpUrl,
    location: z.string().trim().max(120, { error: "Location must be 120 characters or fewer." }),
    salaryMin: salary,
    salaryMax: salary,
    status: z.enum(APPLICATION_STATUSES, { error: "Choose a status." }),
    dateApplied: z.string().trim().refine((value) => value === "" || parseDateOnly(value) !== null, {
      error: "Enter a real calendar date.",
    }),
    notes: z.string().trim().max(5000, { error: "Notes must be 5000 characters or fewer." }),
  })
  .refine(
    (data) => data.salaryMin === null || data.salaryMax === null || data.salaryMin <= data.salaryMax,
    { error: "Minimum salary cannot be higher than the maximum.", path: ["salaryMax"] },
  );

export const interviewSchema = z.object({
  scheduledAt: z.string().refine(
    (value) => {
      if (!/(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return false;
      return !Number.isNaN(Date.parse(value));
    },
    { error: "Enter a valid date and time." },
  ),
  type: z.enum(INTERVIEW_TYPES, { error: "Choose an interview type." }),
  notes: z.string().trim().max(2000, { error: "Notes must be 2000 characters or fewer." }),
  outcome: z.string().trim().max(500, { error: "Outcome must be 500 characters or fewer." }),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type InterviewInput = z.infer<typeof interviewSchema>;

export type FieldErrors = Record<string, string[]>;

export type NormalizeResult<T> = { ok: true; data: T } | { ok: false; fieldErrors: FieldErrors };

export function fieldErrorsOf(error: z.ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const [key, messages] of Object.entries(error.flatten().fieldErrors)) {
    if (!Array.isArray(messages)) continue;
    const text = messages.filter((message): message is string => typeof message === "string");
    if (text.length > 0) result[key] = text;
  }
  return result;
}

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readMoney(formData: FormData, key: string): number | null | "invalid" {
  const raw = readText(formData, key).trim().replace(/[,\s]/g, "");
  if (raw === "") return null;
  if (!/^\d+$/.test(raw)) return "invalid";
  return Number(raw);
}

function mergeErrors(base: FieldErrors, extra: FieldErrors): FieldErrors {
  const merged: FieldErrors = { ...base };
  for (const [key, messages] of Object.entries(extra)) {
    merged[key] = messages;
  }
  return merged;
}

export function normalizeApplicationForm(formData: FormData): NormalizeResult<ApplicationInput> {
  const salaryMin = readMoney(formData, "salaryMin");
  const salaryMax = readMoney(formData, "salaryMax");
  const moneyErrors: FieldErrors = {};

  if (salaryMin === "invalid") {
    moneyErrors.salaryMin = ["Enter a whole number, or leave salary blank."];
  }
  if (salaryMax === "invalid") {
    moneyErrors.salaryMax = ["Enter a whole number, or leave salary blank."];
  }

  const parsed = applicationSchema.safeParse({
    company: readText(formData, "company"),
    role: readText(formData, "role"),
    jobUrl: readText(formData, "jobUrl"),
    location: readText(formData, "location"),
    salaryMin: salaryMin === "invalid" ? null : salaryMin,
    salaryMax: salaryMax === "invalid" ? null : salaryMax,
    status: readText(formData, "status"),
    dateApplied: readText(formData, "dateApplied"),
    notes: readText(formData, "notes"),
  });

  if (!parsed.success || Object.keys(moneyErrors).length > 0) {
    return {
      ok: false,
      fieldErrors: mergeErrors(parsed.success ? {} : fieldErrorsOf(parsed.error), moneyErrors),
    };
  }

  return { ok: true, data: parsed.data };
}

export function normalizeInterviewForm(formData: FormData): NormalizeResult<InterviewInput> {
  const parsed = interviewSchema.safeParse({
    scheduledAt: readText(formData, "scheduledAt"),
    type: readText(formData, "type"),
    notes: readText(formData, "notes"),
    outcome: readText(formData, "outcome"),
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: fieldErrorsOf(parsed.error) };
  }

  return { ok: true, data: parsed.data };
}

export function blankToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

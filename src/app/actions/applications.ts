"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { getCurrentUser } from "@/lib/current-user";
import { parseDateOnly } from "@/lib/dates";
import { db } from "@/lib/db";
import { applicationsHref } from "@/lib/list-query";
import { blankToNull, normalizeApplicationForm } from "@/lib/validations";

function toRecord(data: {
  company: string;
  role: string;
  jobUrl: string;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  status: "WISHLIST" | "APPLIED" | "INTERVIEWING" | "OFFER" | "REJECTED";
  dateApplied: string;
  notes: string;
}) {
  return {
    company: data.company,
    role: data.role,
    jobUrl: blankToNull(data.jobUrl),
    location: blankToNull(data.location),
    salaryMin: data.salaryMin,
    salaryMax: data.salaryMax,
    status: data.status,
    dateApplied: data.dateApplied ? parseDateOnly(data.dateApplied) : null,
    notes: blankToNull(data.notes),
  };
}

export async function createApplication(_state: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const normalized = normalizeApplicationForm(formData);

  if (!normalized.ok) {
    return { message: "Check the highlighted fields.", fieldErrors: normalized.fieldErrors };
  }

  const application = await db.application.create({
    data: { userId: user.id, ...toRecord(normalized.data) },
  });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect(`/applications/${application.id}`);
}

export async function updateApplication(_state: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const id = String(formData.get("id") ?? "");
  const normalized = normalizeApplicationForm(formData);

  if (!normalized.ok) {
    return { message: "Check the highlighted fields.", fieldErrors: normalized.fieldErrors };
  }

  const existing = await db.application.findFirst({ where: { id, userId: user.id }, select: { id: true } });
  if (!existing) return { message: "That application is no longer available." };

  await db.application.update({ where: { id }, data: toRecord(normalized.data) });

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  revalidatePath(`/applications/${id}`);
  redirect(`/applications/${id}`);
}

export async function deleteApplication(id: string) {
  const user = await getCurrentUser();
  const existing = await db.application.findFirst({ where: { id, userId: user.id }, select: { id: true } });

  if (existing) {
    await db.application.delete({ where: { id } });
  }

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect(applicationsHref({ deleted: true }));
}

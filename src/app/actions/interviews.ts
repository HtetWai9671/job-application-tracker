"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/lib/action-state";
import { getCurrentUser } from "@/lib/current-user";
import { db } from "@/lib/db";
import { blankToNull, normalizeInterviewForm } from "@/lib/validations";

async function ownedApplication(userId: string, applicationId: string) {
  return db.application.findFirst({
    where: { id: applicationId, userId },
    select: { id: true },
  });
}

export async function createInterview(_state: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const applicationId = String(formData.get("applicationId") ?? "");
  const normalized = normalizeInterviewForm(formData);

  if (!normalized.ok) {
    return { message: "Check the highlighted fields.", fieldErrors: normalized.fieldErrors };
  }

  const application = await ownedApplication(user.id, applicationId);
  if (!application) return { message: "That application is no longer available." };

  await db.interview.create({
    data: {
      applicationId,
      scheduledAt: new Date(normalized.data.scheduledAt),
      type: normalized.data.type,
      notes: blankToNull(normalized.data.notes),
      outcome: blankToNull(normalized.data.outcome),
    },
  });

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath("/dashboard");
  return { saved: true, savedAt: Date.now(), message: "Interview saved." };
}

export async function updateInterview(_state: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const id = String(formData.get("id") ?? "");
  const normalized = normalizeInterviewForm(formData);

  if (!normalized.ok) {
    return { message: "Check the highlighted fields.", fieldErrors: normalized.fieldErrors };
  }

  const existing = await db.interview.findFirst({
    where: { id, application: { userId: user.id } },
    select: { id: true, applicationId: true },
  });
  if (!existing) return { message: "That interview is no longer available." };

  await db.interview.update({
    where: { id },
    data: {
      scheduledAt: new Date(normalized.data.scheduledAt),
      type: normalized.data.type,
      notes: blankToNull(normalized.data.notes),
      outcome: blankToNull(normalized.data.outcome),
    },
  });

  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath("/dashboard");
  return { saved: true, savedAt: Date.now(), message: "Interview updated." };
}

export async function deleteInterview(id: string) {
  const user = await getCurrentUser();
  const existing = await db.interview.findFirst({
    where: { id, application: { userId: user.id } },
    select: { applicationId: true },
  });

  if (!existing) return;

  await db.interview.delete({ where: { id } });
  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath("/dashboard");
}

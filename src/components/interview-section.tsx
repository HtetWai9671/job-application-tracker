"use client";

import { useActionState, useState, useSyncExternalStore } from "react";

import { createInterview, deleteInterview, updateInterview } from "@/app/actions/interviews";
import { fieldError, initialActionState, type ActionState } from "@/lib/action-state";
import { INTERVIEW_LABEL, INTERVIEW_TYPES, type InterviewType } from "@/lib/constants";
import { Button } from "@/components/button";
import { ConfirmButton } from "@/components/confirm-button";
import { SelectField, TextAreaField, TextField } from "@/components/fields";
import { LocalDateTime } from "@/components/local-datetime";

export type InterviewView = {
  id: string;
  scheduledAt: string;
  fallback: string;
  type: InterviewType;
  notes: string | null;
  outcome: string | null;
  upcoming: boolean;
  relative: string;
};

export function InterviewSection({
  applicationId,
  interviews,
}: {
  applicationId: string;
  interviews: InterviewView[];
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-serif text-2xl tracking-tight">Interviews</h2>
        <p className="mt-1 text-sm text-muted">Phone screens, technical rounds, and onsites for this role.</p>
      </div>
      <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="text-sm font-medium">Log an interview</h3>
        <div className="mt-4">
          <InterviewForm applicationId={applicationId} action={createInterview} resetOnSave />
        </div>
      </div>
      {interviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          No interviews yet. Add the next conversation so it shows up on the dashboard.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {interviews.map((interview) => (
            <li key={interview.id}>
              <InterviewCard interview={interview} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function InterviewCard({ interview }: { interview: InterviewView }) {
  return (
    <article className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-wash px-2.5 py-1 text-xs font-medium text-ink">
              {INTERVIEW_LABEL[interview.type]}
            </span>
            {interview.upcoming ? (
              <span className="text-xs font-medium tracking-wide text-copper uppercase">{interview.relative}</span>
            ) : (
              <span className="text-xs text-muted">{interview.relative}</span>
            )}
          </div>
          <p className="mt-2 text-sm">
            <LocalDateTime iso={interview.scheduledAt} fallback={interview.fallback} />
          </p>
        </div>
        <ConfirmButton
          label="Delete"
          confirmLabel="Delete interview"
          pendingLabel="Deleting…"
          onConfirm={() => deleteInterview(interview.id)}
        />
      </div>
      {interview.outcome ? <p className="mt-3 text-sm text-ink">{interview.outcome}</p> : null}
      {interview.notes ? <p className="mt-2 text-sm whitespace-pre-wrap text-muted">{interview.notes}</p> : null}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-spruce">Edit</summary>
        <div className="mt-4">
          <InterviewForm
            applicationId=""
            interviewId={interview.id}
            action={updateInterview}
            defaultType={interview.type}
            defaultNotes={interview.notes ?? ""}
            defaultOutcome={interview.outcome ?? ""}
            defaultIso={interview.scheduledAt}
          />
        </div>
      </details>
    </article>
  );
}

function InterviewForm({
  applicationId,
  interviewId,
  action,
  resetOnSave = false,
  defaultType = "PHONE",
  defaultNotes = "",
  defaultOutcome = "",
  defaultIso,
}: {
  applicationId: string;
  interviewId?: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  resetOnSave?: boolean;
  defaultType?: InterviewType;
  defaultNotes?: string;
  defaultOutcome?: string;
  defaultIso?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const suggestedWhen = useSyncExternalStore(
    () => () => {},
    () => (defaultIso ? toDatetimeLocal(defaultIso) : ""),
    () => "",
  );
  const [when, setWhen] = useState<string | null>(null);
  const [type, setType] = useState(defaultType);
  const [outcome, setOutcome] = useState(defaultOutcome);
  const [notes, setNotes] = useState(defaultNotes);
  const [seenSave, setSeenSave] = useState<number | undefined>();

  if (resetOnSave && state.savedAt && state.savedAt !== seenSave) {
    setSeenSave(state.savedAt);
    setWhen("");
    setType("PHONE");
    setOutcome("");
    setNotes("");
  }

  return (
    <form
      className="grid gap-4"
      action={(formData) => {
        const local = String(formData.get("scheduledLocal") ?? "");
        const parsed = new Date(local);
        formData.set("scheduledAt", Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString());
        formAction(formData);
      }}
    >
      {applicationId ? <input type="hidden" name="applicationId" value={applicationId} /> : null}
      {interviewId ? <input type="hidden" name="id" value={interviewId} /> : null}
      {state.message && !state.saved ? (
        <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.message}
        </p>
      ) : null}
      {state.saved && state.message ? (
        <p role="status" className="rounded-xl border border-spruce/20 bg-spruce/5 px-3 py-2 text-sm text-spruce">
          {state.message}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Date and time"
          name="scheduledLocal"
          type="datetime-local"
          required
          value={when ?? suggestedWhen}
          onChange={(event) => setWhen(event.target.value)}
          error={fieldError(state, "scheduledAt")}
        />
        <SelectField
          label="Type"
          name="type"
          value={type}
          onChange={(event) => setType(event.target.value as InterviewType)}
          error={fieldError(state, "type")}
        >
          {INTERVIEW_TYPES.map((option) => (
            <option key={option} value={option}>
              {INTERVIEW_LABEL[option]}
            </option>
          ))}
        </SelectField>
      </div>
      <TextField
        label="Outcome"
        name="outcome"
        value={outcome}
        onChange={(event) => setOutcome(event.target.value)}
        error={fieldError(state, "outcome")}
      />
      <TextAreaField
        label="Notes"
        name="notes"
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        error={fieldError(state, "notes")}
      />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : interviewId ? "Update interview" : "Add interview"}
        </Button>
      </div>
    </form>
  );
}

function toDatetimeLocal(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

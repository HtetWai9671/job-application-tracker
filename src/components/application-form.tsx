"use client";

import { useActionState, useState } from "react";

import { createApplication, updateApplication } from "@/app/actions/applications";
import { fieldError, initialActionState, type ActionState } from "@/lib/action-state";
import { APPLICATION_STATUSES, STATUS_LABEL, type ApplicationStatus } from "@/lib/constants";
import { Button, ButtonLink } from "@/components/button";
import { SelectField, TextAreaField, TextField } from "@/components/fields";

export type ApplicationFormValues = {
  company: string;
  role: string;
  jobUrl: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  status: ApplicationStatus;
  dateApplied: string;
  notes: string;
};

const emptyValues: ApplicationFormValues = {
  company: "",
  role: "",
  jobUrl: "",
  location: "",
  salaryMin: "",
  salaryMax: "",
  status: "WISHLIST",
  dateApplied: "",
  notes: "",
};

export function ApplicationForm({
  mode,
  applicationId,
  values = emptyValues,
}: {
  mode: "create" | "edit";
  applicationId?: string;
  values?: ApplicationFormValues;
}) {
  const action = mode === "create" ? createApplication : updateApplication;
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const [fields, setFields] = useState(values);

  function setField(name: keyof ApplicationFormValues) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const next = event.target.value;
      setFields((current) => ({ ...current, [name]: next }));
    };
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {applicationId ? <input type="hidden" name="id" value={applicationId} /> : null}
      <FormAlert state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Company"
          name="company"
          required
          value={fields.company}
          onChange={setField("company")}
          error={fieldError(state, "company")}
        />
        <TextField
          label="Role"
          name="role"
          required
          value={fields.role}
          onChange={setField("role")}
          error={fieldError(state, "role")}
        />
        <TextField
          label="Job link"
          name="jobUrl"
          type="url"
          placeholder="https://"
          value={fields.jobUrl}
          onChange={setField("jobUrl")}
          error={fieldError(state, "jobUrl")}
        />
        <TextField
          label="Location"
          name="location"
          value={fields.location}
          onChange={setField("location")}
          error={fieldError(state, "location")}
        />
        <TextField
          label="Salary minimum"
          name="salaryMin"
          inputMode="numeric"
          placeholder="70000"
          hint="Annual USD, optional."
          value={fields.salaryMin}
          onChange={setField("salaryMin")}
          error={fieldError(state, "salaryMin")}
        />
        <TextField
          label="Salary maximum"
          name="salaryMax"
          inputMode="numeric"
          placeholder="85000"
          value={fields.salaryMax}
          onChange={setField("salaryMax")}
          error={fieldError(state, "salaryMax")}
        />
        <SelectField
          label="Status"
          name="status"
          value={fields.status}
          onChange={setField("status")}
          error={fieldError(state, "status")}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Date applied"
          name="dateApplied"
          type="date"
          value={fields.dateApplied}
          onChange={setField("dateApplied")}
          hint="Leave blank for roles you have not sent yet."
          error={fieldError(state, "dateApplied")}
        />
      </div>
      <TextAreaField
        label="Notes"
        name="notes"
        value={fields.notes}
        onChange={setField("notes")}
        error={fieldError(state, "notes")}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Save application" : "Save changes"}
        </Button>
        <ButtonLink href={applicationId ? `/applications/${applicationId}` : "/applications"} variant="ghost">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}

function FormAlert({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
    <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
      {state.message}
    </p>
  );
}

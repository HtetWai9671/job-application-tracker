import type { Metadata } from "next";

import { ApplicationForm } from "@/components/application-form";

export const metadata: Metadata = { title: "New application" };

export default function NewApplicationPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-serif text-4xl tracking-tight">New application</h1>
        <p className="mt-2 text-muted">Company and role are required. Everything else can wait.</p>
      </div>
      <div className="rounded-3xl border border-line bg-card p-5 sm:p-7">
        <ApplicationForm mode="create" />
      </div>
    </div>
  );
}

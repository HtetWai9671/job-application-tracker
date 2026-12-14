import type { Metadata } from "next";

import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <div className="rounded-3xl border border-line bg-card p-6 shadow-[0_20px_50px_rgb(28_25_21/0.05)] sm:p-8">
      <h1 className="font-serif text-3xl tracking-tight">Create your tracker</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Your applications stay on this account. Nobody else can see them.
      </p>
      <div className="mt-6">
        <SignUpForm />
      </div>
    </div>
  );
}

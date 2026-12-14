import type { Metadata } from "next";

import { SignInForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="rounded-3xl border border-line bg-card p-6 shadow-[0_20px_50px_rgb(28_25_21/0.05)] sm:p-8">
      <h1 className="font-serif text-3xl tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Sign in to the applications and interviews on your account.
      </p>
      <p className="mt-3 rounded-2xl bg-paper px-3 py-2 text-sm leading-6 text-muted">
        Demo account after seeding: <span className="text-ink">alex@demo.meridian.app</span> ·{" "}
        <span className="text-ink">DemoPass123!</span>
      </p>
      <div className="mt-6">
        <SignInForm />
      </div>
    </div>
  );
}

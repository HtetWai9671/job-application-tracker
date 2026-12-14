import Link from "next/link";
import { Suspense } from "react";

import { ButtonLink } from "@/components/button";
import { Logo } from "@/components/logo";
import { StatusBadge } from "@/components/status-badge";
import { getOptionalUser } from "@/lib/current-user";

const preview = [
  { company: "Stripe", role: "Full-Stack Engineer", location: "Dublin", status: "INTERVIEWING" as const },
  { company: "Monzo", role: "Graduate Software Engineer", location: "London", status: "OFFER" as const },
  { company: "Linear", role: "Software Engineer", location: "Remote", status: "WISHLIST" as const },
];

export default function HomePage() {
  return (
    <div className="landing-glow min-h-full">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5">
        <header className="flex items-center justify-between gap-4 py-5">
          <Logo />
          <Suspense fallback={<div className="h-10 w-40 animate-pulse rounded-full bg-wash" />}>
            <HomeAuth />
          </Suspense>
        </header>
        <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div>
            <p className="text-sm font-medium tracking-[0.16em] text-copper uppercase">Job search, kept in order</p>
            <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Every application, from wishlist to <span className="text-copper italic">offer</span>.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-muted">
              Meridian is a private tracker for the roles you want, the ones you have sent, and the interviews
              still on the calendar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/sign-up">Start tracking</ButtonLink>
              <ButtonLink href="/sign-in" variant="secondary">
                Sign in
              </ButtonLink>
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-card/90 p-5 shadow-[0_24px_60px_rgb(28_25_21/0.08)]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">This week</p>
              <p className="text-sm text-muted">Sample</p>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3">
              <Stat label="Interviewing" value="3" />
              <Stat label="Response" value="67%" />
              <Stat label="Upcoming" value="3" />
            </dl>
            <ul className="mt-5 flex flex-col gap-2">
              {preview.map((item) => (
                <li key={item.company} className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-3 py-3">
                  <div>
                    <p className="font-medium">{item.company}</p>
                    <p className="text-sm text-muted">
                      {item.role} · {item.location}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          </div>
        </main>
        <section className="grid gap-4 border-t border-line py-10 sm:grid-cols-3">
          <Feature title="One list" body="Search, filter by status, and sort by the day you applied." />
          <Feature title="Every round" body="Log phone screens, technicals, HR chats, and onsites on the role they belong to." />
          <Feature title="A clear rate" body="See how often applications turn into a reply, and which interviews are next." />
        </section>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-6 text-sm text-muted">
          <p>Meridian</p>
          <p>
            <Link href="/sign-in" className="hover:text-ink">
              Demo sign-in
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

async function HomeAuth() {
  const user = await getOptionalUser();
  if (user) {
    return <ButtonLink href="/dashboard">Open tracker</ButtonLink>;
  }
  return (
    <div className="flex items-center gap-2">
      <ButtonLink href="/sign-in" variant="ghost">
        Sign in
      </ButtonLink>
      <ButtonLink href="/sign-up">Create account</ButtonLink>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-paper px-3 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-2xl">{value}</dd>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}

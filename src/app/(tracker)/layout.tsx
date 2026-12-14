import { Suspense } from "react";

import { Logo } from "@/components/logo";
import { TrackerNav } from "@/components/tracker-nav";
import { UserMenu } from "@/components/user-menu";

export default function TrackerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-spruce focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-line/80 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex flex-wrap items-center gap-4">
            <Logo href="/dashboard" />
            <Suspense fallback={<div className="h-8 w-44 animate-pulse rounded-full bg-wash" />}>
              <TrackerNav />
            </Suspense>
          </div>
          <Suspense fallback={<div className="ml-auto h-8 w-28 animate-pulse rounded-full bg-wash" />}>
            <div className="ml-auto">
              <UserMenu />
            </div>
          </Suspense>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl px-5 py-8">
        {children}
      </main>
    </div>
  );
}

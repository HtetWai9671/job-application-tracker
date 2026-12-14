"use client";

import { useEffect } from "react";

import { Button } from "@/components/button";

export default function TrackerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-16">
      <h1 className="font-serif text-3xl tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-muted">This page did not load. Your applications were not changed.</p>
      <div className="mt-6">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}

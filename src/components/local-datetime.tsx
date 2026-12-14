"use client";

import { useSyncExternalStore } from "react";

function formatLocal(iso: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function LocalDateTime({ iso, fallback }: { iso: string; fallback: string }) {
  const text = useSyncExternalStore(
    () => () => {},
    () => formatLocal(iso),
    () => fallback,
  );

  return <time dateTime={iso}>{text}</time>;
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  hourCycle: "h23",
});

export function formatSalary(min: number | null, max: number | null): string {
  if (min != null && max != null) {
    return `${money.format(min)} – ${money.format(max)}`;
  }
  if (min != null) return `${money.format(min)}+`;
  if (max != null) return `Up to ${money.format(max)}`;
  return "Not listed";
}

export function formatDateUTC(date: Date): string {
  return dayFormat.format(date);
}

export function formatDateTimeUTC(date: Date): string {
  return dateTimeFormat.format(date);
}

export function formatRate(rate: number | null): string {
  if (rate === null) return "—";
  return `${Math.round(rate * 100)}%`;
}

export function firstName(name: string): string {
  const part = name.trim().split(/\s+/)[0];
  return part || "there";
}

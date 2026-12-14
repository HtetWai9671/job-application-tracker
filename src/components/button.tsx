import Link from "next/link";

import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-spruce text-paper hover:bg-spruce-dark",
  secondary: "border border-line bg-card text-ink hover:bg-wash",
  ghost: "text-ink hover:bg-wash",
  danger: "border border-danger/25 bg-card text-danger hover:bg-danger/5",
} as const;

const base =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spruce";

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button className={cn(base, variants[variant], className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof variants;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(base, variants[variant], className)}>
      {children}
    </Link>
  );
}

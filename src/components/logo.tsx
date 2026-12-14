import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 text-ink">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-spruce text-paper" aria-hidden>
        <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none">
          <path d="M16 7v18M10.5 16h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="16" cy="11.5" r="2" fill="#E7B08A" />
        </svg>
      </span>
      <span className="font-serif text-xl tracking-tight">Meridian</span>
    </Link>
  );
}

import { STATUS_LABEL, type ApplicationStatus } from "@/lib/constants";
import { cn } from "@/lib/cn";

const tone: Record<ApplicationStatus, string> = {
  WISHLIST: "bg-wash text-muted",
  APPLIED: "bg-[#e7eef6] text-[#1d4f86]",
  INTERVIEWING: "bg-[#f8efd4] text-[#8a5b10]",
  OFFER: "bg-[#e4f3e8] text-[#1c6b3c]",
  REJECTED: "bg-[#f8e7e3] text-[#8d382f]",
};

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium tracking-wide",
        tone[status],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

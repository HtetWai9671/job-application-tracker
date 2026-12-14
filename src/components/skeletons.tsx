export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="h-10 w-64 animate-pulse rounded-xl bg-wash" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-2xl bg-wash" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-wash" />
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      <div className="h-10 w-56 animate-pulse rounded-xl bg-wash" />
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-24 animate-pulse rounded-2xl bg-wash" />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="h-8 w-32 animate-pulse rounded-xl bg-wash" />
      <div className="h-16 w-2/3 animate-pulse rounded-xl bg-wash" />
      <div className="h-40 animate-pulse rounded-2xl bg-wash" />
      <div className="h-56 animate-pulse rounded-2xl bg-wash" />
    </div>
  );
}

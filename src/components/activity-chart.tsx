import type { WeekBucket } from "@/lib/stats";

export function ActivityChart({ buckets }: { buckets: WeekBucket[] }) {
  const width = 640;
  const height = 200;
  const pad = { left: 4, right: 4, top: 18, bottom: 32 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  const gap = 8;
  const barWidth = (innerWidth - gap * (buckets.length - 1)) / buckets.length;
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${total} applications in the last ${buckets.length} weeks`}
        className="h-auto w-full"
      >
        {buckets.map((bucket, index) => {
          const barHeight = bucket.count === 0 ? 2 : Math.max(8, (bucket.count / max) * innerHeight);
          const x = pad.left + index * (barWidth + gap);
          const y = pad.top + innerHeight - barHeight;
          return (
            <g key={bucket.weekStart}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="5"
                className={bucket.count === 0 ? "fill-line" : "fill-spruce"}
              >
                <title>
                  {bucket.label}: {bucket.count}
                </title>
              </rect>
              {bucket.count > 0 ? (
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" className="fill-muted text-[11px]">
                  {bucket.count}
                </text>
              ) : null}
              <text
                x={x + barWidth / 2}
                y={height - 8}
                textAnchor="middle"
                className="fill-muted text-[11px]"
              >
                {bucket.label}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>Applications by week</caption>
        <thead>
          <tr>
            <th>Week of</th>
            <th>Applications</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((bucket) => (
            <tr key={bucket.weekStart}>
              <td>{bucket.label}</td>
              <td>{bucket.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

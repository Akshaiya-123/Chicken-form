"use client";

export function LoadingSkeleton({ rows = 5, columns = 5, variant = "table" }) {
  if (variant === "cards") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-[#e2e8e1] bg-white p-5 space-y-3"
          >
            <div className="h-3.5 w-24 rounded bg-stone-200" />
            <div className="h-7 w-32 rounded bg-stone-200" />
            <div className="h-3 w-40 rounded bg-stone-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#e2e8e1] bg-white">
      <div className="border-b border-[#e2e8e1] bg-[#f8faf7] px-4 py-3 flex gap-4 animate-pulse">
        {Array.from({ length: columns }).map((_, c) => (
          <div key={c} className="h-4 flex-1 rounded bg-stone-200" />
        ))}
      </div>
      <div className="divide-y divide-[#eef2ed]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-4 py-3.5 flex gap-4 animate-pulse">
            {Array.from({ length: columns }).map((_, c) => (
              <div key={c} className="h-4 flex-1 rounded bg-stone-100" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

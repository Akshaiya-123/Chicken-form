"use client";

export function ChartCard({
  title,
  subtitle,
  actions,
  isLoading = false,
  isEmpty = false,
  emptyMessage = "No chart data available for this period.",
  heightClass = "h-72",
  children,
}) {
  return (
    <div className="rounded-xl border border-[#e2e8e1] bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#1c2420]">{title}</h3>
          {subtitle && (
            <p className="text-xs text-[#5c6b61] mt-0.5">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      {isLoading ? (
        <div className={`${heightClass} w-full rounded-lg bg-stone-100 animate-pulse`} />
      ) : isEmpty ? (
        <div
          className={`${heightClass} flex items-center justify-center rounded-lg border border-dashed border-[#d4ddd3] bg-[#fafcf9] text-xs text-[#64746b]`}
        >
          {emptyMessage}
        </div>
      ) : (
        <div className={`${heightClass} w-full`}>{children}</div>
      )}
    </div>
  );
}

"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

const TONE_STYLES = {
  green: "bg-[#ecfdf3] text-[#14532d] border-[#bbf7d0]",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  slate: "bg-stone-100 text-stone-700 border-stone-200",
};

export function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  tone = "green",
  isLoading = false,
}) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-[#e2e8e1] bg-white p-4 sm:p-5 shadow-xs animate-pulse">
        <div className="flex items-start justify-between">
          <div className="h-4 w-28 rounded bg-stone-200" />
          <div className="h-9 w-9 rounded-lg bg-stone-200" />
        </div>
        <div className="mt-4 h-7 w-24 rounded bg-stone-200" />
        <div className="mt-2 h-3 w-36 rounded bg-stone-100" />
      </div>
    );
  }

  const isPositive = typeof trend === "number" && trend >= 0;

  return (
    <div className="rounded-xl border border-[#e2e8e1] bg-white p-4 sm:p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5c6b61] truncate">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#1c2420]">
            {value ?? "—"}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              TONE_STYLES[tone] || TONE_STYLES.green
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || typeof trend === "number") && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {typeof trend === "number" && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                isPositive ? "text-emerald-700" : "text-red-600"
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(trend)}%
            </span>
          )}
          <span className="text-[#5c6b61] truncate">
            {trendLabel || subtitle}
          </span>
        </div>
      )}
    </div>
  );
}

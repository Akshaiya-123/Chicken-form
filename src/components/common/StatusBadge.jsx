"use client";

import { STATUS_CONFIG } from "@/constants/statuses";

const VARIANT_CLASSES = {
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  error: "bg-red-50 text-red-800 border-red-200",
  info: "bg-sky-50 text-sky-800 border-sky-200",
  neutral: "bg-stone-100 text-stone-700 border-stone-200",
};

const DOT_CLASSES = {
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  error: "bg-red-600",
  info: "bg-sky-600",
  neutral: "bg-stone-500",
};

export function StatusBadge({ status, label, variant }) {
  const key = String(status || "").toUpperCase().replace(/\s+/g, "_");
  const config = STATUS_CONFIG[key] || {
    label: label || status || "Unknown",
    variant: variant || "neutral",
  };
  const finalVariant = variant || config.variant;
  const finalLabel = label || config.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        VARIANT_CLASSES[finalVariant] || VARIANT_CLASSES.neutral
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          DOT_CLASSES[finalVariant] || DOT_CLASSES.neutral
        }`}
      />
      {finalLabel}
    </span>
  );
}

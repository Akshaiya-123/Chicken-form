"use client";

import { RotateCcw } from "lucide-react";

export function FilterPanel({ children, onReset, activeCount = 0, rightSlot }) {
  return (
    <div className="rounded-xl border border-[#e2e8e1] bg-white p-3.5 sm:p-4 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-wrap items-end gap-3">{children}</div>
        <div className="flex items-center gap-2 shrink-0">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-xs font-medium text-[#4a5a50] hover:bg-[#f5f7f4] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset{activeCount > 0 ? ` (${activeCount})` : ""}
            </button>
          )}
          {rightSlot}
        </div>
      </div>
    </div>
  );
}

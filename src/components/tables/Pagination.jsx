"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-[#e2e8e1] bg-white px-4 py-3 text-xs text-[#5c6b61]">
      <div>
        Showing <span className="font-semibold text-[#1c2420]">{start}</span> to{" "}
        <span className="font-semibold text-[#1c2420]">{end}</span> of{" "}
        <span className="font-semibold text-[#1c2420]">{total}</span> results
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#d4ddd3] bg-white px-2.5 py-1.5 font-medium text-[#1c2420] hover:bg-[#f5f7f4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        <span className="px-2.5 font-medium text-[#1c2420]">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#d4ddd3] bg-white px-2.5 py-1.5 font-medium text-[#1c2420] hover:bg-[#f5f7f4] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

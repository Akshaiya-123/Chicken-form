"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "./Pagination";

export function DataTable({
  columns = [],
  data = [],
  keyField = "id",
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription = "Add a new entry or adjust your filters.",
  emptyAction,
  sortBy,
  sortOrder = "asc",
  onSort,
  pagination,
  onPageChange,
  onRowClick,
}) {
  if (isLoading) {
    return <LoadingSkeleton rows={6} columns={Math.max(4, columns.length)} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e8e1] bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#e2e8e1] text-left text-sm">
          <thead className="bg-[#f8faf7]">
            <tr>
              {columns.map((col) => {
                const isSorted = sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#4a5a50] whitespace-nowrap ${
                      col.align === "right" ? "text-right" : ""
                    } ${col.headerClassName || ""}`}
                  >
                    {col.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() =>
                          onSort(
                            col.key,
                            isSorted && sortOrder === "asc" ? "desc" : "asc"
                          )
                        }
                        className="inline-flex items-center gap-1 hover:text-[#14532d] cursor-pointer"
                      >
                        {col.label}
                        {isSorted ? (
                          sortOrder === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[#14532d]" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-[#14532d]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#eef2ed] bg-white">
            {data.map((row, idx) => (
              <tr
                key={row[keyField] ?? idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? "cursor-pointer hover:bg-[#f4f8f3]"
                    : "hover:bg-[#fafcf9]"
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-sm text-[#1c2420] ${
                      col.align === "right" ? "text-right tabular-nums" : ""
                    } ${col.cellClassName || ""}`}
                  >
                    {col.render ? col.render(row, idx) : row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && onPageChange && (
        <Pagination
          page={pagination.page || 1}
          pageSize={pagination.pageSize || 10}
          total={pagination.total ?? data.length}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

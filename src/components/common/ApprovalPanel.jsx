"use client";

import { useState } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { formatDateTime } from "@/utils/formatters";

export function ApprovalPanel({
  item,
  canApprove = true,
  isSubmitting = false,
  onApprove,
  onReject,
  history = [],
}) {
  const [remarks, setRemarks] = useState("");
  const isPending =
    !item?.status ||
    ["PENDING", "PENDING_VERIFICATION", "PENDING_QUALITY"].includes(
      String(item.status).toUpperCase()
    );

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#e2e8e1] bg-[#f8faf7] p-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5c6b61]">
            Submission Summary
          </span>
          <StatusBadge status={item?.status || "PENDING"} />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <p className="text-xs text-[#64746b]">Entry Type</p>
            <p className="font-medium text-[#1c2420]">{item?.entryType || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-[#64746b]">Supervisor</p>
            <p className="font-medium text-[#1c2420]">{item?.supervisorName || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-[#64746b]">Layer / Batch</p>
            <p className="font-medium text-[#1c2420]">
              {item?.layerOrBatch || item?.batchName || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64746b]">Submitted Quantity</p>
            <p className="font-semibold text-[#14532d]">
              {item?.submittedQuantity ?? "—"}
            </p>
          </div>
        </div>
        {item?.notes && (
          <div className="pt-1 border-t border-[#e2e8e1]">
            <p className="text-xs text-[#64746b]">Supervisor Notes</p>
            <p className="text-xs text-[#1c2420] mt-0.5">{item.notes}</p>
          </div>
        )}
      </div>

      {canApprove && isPending && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#415046] mb-1.5">
              Verifier Remarks
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter verification observations or rejection reason..."
              className="w-full rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onReject?.(item, remarks)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
            >
              <XCircle className="h-4 w-4" />
              Reject Entry
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onApprove?.(item, remarks)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-sm font-medium text-white hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve &amp; Finalize
            </button>
          </div>
        </div>
      )}

      {Array.isArray(history) && history.length > 0 && (
        <div className="border-t border-[#e2e8e1] pt-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#5c6b61] mb-2">
            Verification History
          </h4>
          <ul className="space-y-2">
            {history.map((h, i) => (
              <li
                key={h.id || i}
                className="flex items-start justify-between gap-2 rounded-lg border border-[#eef2ed] bg-white px-3 py-2 text-xs"
              >
                <div className="flex items-start gap-2">
                  <Clock className="h-3.5 w-3.5 mt-0.5 text-[#64746b]" />
                  <div>
                    <p className="font-medium text-[#1c2420]">
                      {h.action || h.status} by {h.actorName || "Verifier"}
                    </p>
                    {h.remarks && (
                      <p className="text-[#5c6b61] mt-0.5">{h.remarks}</p>
                    )}
                  </div>
                </div>
                <span className="text-[#64746b] whitespace-nowrap">
                  {formatDateTime(h.createdAt || h.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

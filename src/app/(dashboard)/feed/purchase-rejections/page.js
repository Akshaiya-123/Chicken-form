"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { formatCurrency, formatDate, formatWeight } from "@/utils/formatters";

export default function PurchaseRejectionsPage() {
  const [selected, setSelected] = useState(null);
  const [decisionType, setDecisionType] = useState("RETURN_MATERIAL"); // 'RETURN_MATERIAL' | 'ACCEPT_WITH_REBATE'
  const [rebateAmount, setRebateAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getRejections(p), { page: 1, pageSize: 10 });

  const rows = Array.isArray(data) ? data : data?.items || [];

  const handleResolve = async () => {
    if (!selected) return;
    if (decisionType === "ACCEPT_WITH_REBATE" && (!rebateAmount || Number(rebateAmount) <= 0)) {
      toast.error("Please enter a valid negotiated rebate amount.");
      return;
    }
    setSubmitting(true);
    try {
      await feedService.submitRejectionDecision(selected.id, {
        decision: decisionType,
        negotiatedRebateAmount:
          decisionType === "ACCEPT_WITH_REBATE" ? Number(rebateAmount) : 0,
        remarks,
      });
      toast.success("Rejection decision recorded. Purchase bill updated accordingly.");
      setSelected(null);
      setRebateAmount("");
      setRemarks("");
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to submit rejection resolution.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Purchase Rejection Management"
        subtitle="Manage quality-rejected lots: return material to supplier or accept with negotiated rebate. Purchase bills are not finalized until decision approval."
      />

      <DataTable
        columns={[
          { key: "purchaseNumber", label: "PO #" },
          { key: "rejectionDate", label: "Rejected On", render: (r) => formatDate(r.rejectionDate || r.createdAt) },
          { key: "supplierName", label: "Supplier" },
          { key: "materialName", label: "Raw Material" },
          { key: "netWeight", label: "Net Weight", align: "right", render: (r) => formatWeight(r.netWeight) },
          { key: "rejectionReason", label: "Quality Issue / Reason" },
          { key: "finalDecision", label: "Decision", render: (r) => <StatusBadge status={r.finalDecision || r.status || "PENDING_DECISION"} /> },
          { key: "finalBillAmount", label: "Final Bill", align: "right", render: (r) => formatCurrency(r.finalBillAmount) },
          {
            key: "actions",
            label: "Action",
            align: "right",
            render: (r) => (
              <button
                type="button"
                onClick={() => {
                  setSelected(r);
                  setDecisionType("RETURN_MATERIAL");
                  setRebateAmount("");
                  setRemarks("");
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Resolve
              </button>
            ),
          },
        ]}
        data={rows}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        pagination={
          meta || { page: params.page, pageSize: params.pageSize, total: rows.length }
        }
        onPageChange={(page) => setParams({ page })}
      />

      <FormModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Resolve Rejected Purchase – PO #${selected?.purchaseNumber || ""}`}
        subtitle="Select Return Material or Accept with Negotiated Rebate to finalize bill."
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="rounded-lg bg-[#f8faf7] border border-[#e2e8e1] p-3.5 space-y-1">
              <p><strong>Supplier:</strong> {selected.supplierName}</p>
              <p><strong>Material:</strong> {selected.materialName} ({formatWeight(selected.netWeight)})</p>
              <p><strong>Quality Issue:</strong> {selected.qualityIssueDetails || selected.rejectionReason}</p>
              <p><strong>Original Bill Value:</strong> {formatCurrency(selected.originalAmount)}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDecisionType("RETURN_MATERIAL")}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 font-semibold cursor-pointer ${
                  decisionType === "RETURN_MATERIAL"
                    ? "border-red-600 bg-red-50 text-red-700"
                    : "border-[#d4ddd3] bg-white text-[#4a5a50]"
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                Return Material
              </button>
              <button
                type="button"
                onClick={() => setDecisionType("ACCEPT_WITH_REBATE")}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 font-semibold cursor-pointer ${
                  decisionType === "ACCEPT_WITH_REBATE"
                    ? "border-[#14532d] bg-[#ecfdf3] text-[#14532d]"
                    : "border-[#d4ddd3] bg-white text-[#4a5a50]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Accept with Rebate
              </button>
            </div>

            {decisionType === "ACCEPT_WITH_REBATE" && (
              <div>
                <label className="block font-semibold uppercase text-[#415046] mb-1">
                  Negotiated Rebate Amount (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={rebateAmount}
                  onChange={(e) => setRebateAmount(e.target.value)}
                  className="w-full rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm"
                  placeholder="Enter agreed deduction"
                />
              </div>
            )}

            <div>
              <label className="block font-semibold uppercase text-[#415046] mb-1">
                Final Decision Remarks
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm"
                placeholder="Document agreement with supplier..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleResolve}
                className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
              >
                {submitting ? "Submitting..." : "Approve Final Decision"}
              </button>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

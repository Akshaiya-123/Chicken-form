"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { CheckCircle2, ClipboardCheck, Scale, XCircle } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { formatDate, formatWeight } from "@/utils/formatters";

const weighmentSchema = z.object({
  purchaseId: z.string().min(1, "Select received purchase"),
  truckNumber: z.string().min(2, "Truck number required"),
  grossWeight: z.coerce.number().positive("Gross weight must be > 0"),
  bagCount: z.coerce.number().int().min(0),
  bagDeduction: z.coerce.number().min(0),
  remarks: z.string().optional(),
});

function WeighmentQualityContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "quality" ? "quality" : "weighment";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [weighModalOpen, setWeighModalOpen] = useState(false);
  const [inspectRow, setInspectRow] = useState(null);
  const [qcRemarks, setQcRemarks] = useState("");
  const [moisturePct, setMoisturePct] = useState("");
  const [submittingQc, setSubmittingQc] = useState(false);

  const weighmentsQuery = useApiQuery((p) => feedService.getWeighments(p), {
    page: 1,
    pageSize: 10,
  });
  const qualityQuery = useApiQuery((p) => feedService.getQualityInspections(p), {
    page: 1,
    pageSize: 10,
  });
  const pendingPurchasesQuery = useApiQuery(() =>
    feedService.getPurchases({ status: "PENDING", pageSize: 100 })
  );

  const weighments = Array.isArray(weighmentsQuery.data)
    ? weighmentsQuery.data
    : weighmentsQuery.data?.items || [];
  const inspections = Array.isArray(qualityQuery.data)
    ? qualityQuery.data
    : qualityQuery.data?.items || [];
  const pendingPurchases = Array.isArray(pendingPurchasesQuery.data)
    ? pendingPurchasesQuery.data
    : pendingPurchasesQuery.data?.items || [];

  const weighForm = useForm({
    resolver: zodResolver(weighmentSchema),
    defaultValues: {
      purchaseId: "",
      truckNumber: "",
      grossWeight: "",
      bagCount: 0,
      bagDeduction: 0,
      remarks: "",
    },
  });

  const gross = Number(weighForm.watch("grossWeight") || 0);
  const bagDed = Number(weighForm.watch("bagDeduction") || 0);
  const netWeight = Math.max(0, gross - bagDed);

  const handleSaveWeighment = async (values) => {
    try {
      await feedService.createWeighment({
        ...values,
        netWeight,
      });
      toast.success("Weighment recorded. Ready for Quality Inspection.");
      setWeighModalOpen(false);
      weighmentsQuery.refetch();
      qualityQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save weighment.");
    }
  };

  const handleQcDecision = async (decision) => {
    if (!inspectRow) return;
    if (decision === "REJECT" && !qcRemarks.trim()) {
      toast.error("Please provide quality rejection reason.");
      return;
    }
    setSubmittingQc(true);
    try {
      await feedService.submitQualityDecision(inspectRow.id, {
        decision,
        moisturePercentage: moisturePct ? Number(moisturePct) : undefined,
        remarks: qcRemarks,
      });
      toast.success(
        decision === "APPROVE"
          ? "Quality approved! Raw material stock updated by backend."
          : "Lot rejected and sent to Purchase Rejection Management."
      );
      setInspectRow(null);
      setQcRemarks("");
      setMoisturePct("");
      qualityQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to submit quality inspection decision.");
    } finally {
      setSubmittingQc(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Weighment & Quality Approval"
        subtitle="Workflow: Raw material received → Weighment entered → Bag deduction → Net weight calculated → Quality inspection → Approve or Reject."
        actions={
          <button
            type="button"
            onClick={() => {
              weighForm.reset();
              setWeighModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Scale className="h-4 w-4" />
            New Weighment Entry
          </button>
        }
      />

      <div className="flex gap-2 border-b border-[#e2e8e1]">
        <button
          type="button"
          onClick={() => setActiveTab("weighment")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "weighment"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Weighment Entries
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("quality")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "quality"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Quality Inspection &amp; Approval
        </button>
      </div>

      {activeTab === "weighment" ? (
        <DataTable
          columns={[
            { key: "date", label: "Date", render: (r) => formatDate(r.weighmentDate || r.createdAt) },
            { key: "purchaseNumber", label: "PO #" },
            { key: "supplierName", label: "Supplier" },
            { key: "materialName", label: "Material" },
            { key: "truckNumber", label: "Truck #" },
            { key: "grossWeight", label: "Gross Wt", align: "right", render: (r) => formatWeight(r.grossWeight) },
            { key: "bagDeduction", label: "Bag Ded.", align: "right", render: (r) => formatWeight(r.bagDeduction) },
            {
              key: "netWeight",
              label: "Net Weight",
              align: "right",
              render: (r) => (
                <span className="font-bold text-[#14532d]">
                  {formatWeight(r.netWeight)}
                </span>
              ),
            },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "WEIGHED"} /> },
          ]}
          data={weighments}
          isLoading={weighmentsQuery.isLoading}
          error={weighmentsQuery.error}
          onRetry={weighmentsQuery.refetch}
        />
      ) : (
        <DataTable
          columns={[
            { key: "purchaseNumber", label: "PO #" },
            { key: "supplierName", label: "Supplier" },
            { key: "materialName", label: "Raw Material" },
            { key: "netWeight", label: "Net Weight", align: "right", render: (r) => formatWeight(r.netWeight) },
            { key: "status", label: "QC Status", render: (r) => <StatusBadge status={r.status || "PENDING_QUALITY"} /> },
            {
              key: "actions",
              label: "Inspect",
              align: "right",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => setInspectRow(r)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532d] bg-[#ecfdf3] px-3 py-1.5 text-xs font-semibold text-[#14532d] hover:bg-[#dcfce7] cursor-pointer"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Inspect
                </button>
              ),
            },
          ]}
          data={inspections}
          isLoading={qualityQuery.isLoading}
          error={qualityQuery.error}
          onRetry={qualityQuery.refetch}
        />
      )}

      {/* Weighment Modal */}
      <FormModal
        open={weighModalOpen}
        onClose={() => setWeighModalOpen(false)}
        title="Record Weighment Entry"
        footer={
          <>
            <button type="button" onClick={() => setWeighModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="weighment-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Weighment
            </button>
          </>
        }
      >
        <form id="weighment-form" onSubmit={weighForm.handleSubmit(handleSaveWeighment)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            label="Received Purchase"
            name="purchaseId"
            required
            register={weighForm.register}
            error={weighForm.formState.errors.purchaseId}
            options={pendingPurchases.map((p) => ({
              value: String(p.id),
              label: `${p.purchaseNumber || p.id} – ${p.supplierName} (${p.materialName})`,
            }))}
            className="sm:col-span-2"
          />
          <FormInput label="Truck Number" name="truckNumber" required register={weighForm.register} error={weighForm.formState.errors.truckNumber} />
          <FormInput label="Number of Bags" name="bagCount" type="number" register={weighForm.register} />
          <FormInput label="Gross Weight (kg)" name="grossWeight" type="number" step="0.01" required register={weighForm.register} error={weighForm.formState.errors.grossWeight} />
          <FormInput label="Bag Deduction (kg)" name="bagDeduction" type="number" step="0.01" required register={weighForm.register} />
          <div className="sm:col-span-2 rounded-lg border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-2.5 flex justify-between text-xs">
            <span className="font-medium text-[#14532d]">Calculated Net Weight</span>
            <strong className="text-base text-[#14532d]">{formatWeight(netWeight)}</strong>
          </div>
          <FormTextarea label="Remarks" name="remarks" register={weighForm.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      {/* Quality Inspection Modal */}
      <FormModal
        open={Boolean(inspectRow)}
        onClose={() => setInspectRow(null)}
        title={`Quality Inspection – PO #${inspectRow?.purchaseNumber || inspectRow?.id || ""}`}
        size="sm"
      >
        {inspectRow && (
          <div className="space-y-4">
            <div className="rounded-lg bg-[#f8faf7] p-3 text-xs space-y-1">
              <p><strong>Supplier:</strong> {inspectRow.supplierName}</p>
              <p><strong>Material:</strong> {inspectRow.materialName}</p>
              <p><strong>Net Weight:</strong> {formatWeight(inspectRow.netWeight)}</p>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Moisture % (Optional)
              </label>
              <input
                type="number"
                step="0.1"
                value={moisturePct}
                onChange={(e) => setMoisturePct(e.target.value)}
                className="w-full rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Inspection Remarks / Rejection Reason
              </label>
              <textarea
                rows={3}
                value={qcRemarks}
                onChange={(e) => setQcRemarks(e.target.value)}
                className="w-full rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm"
                placeholder="Note grain quality, moisture, contamination, etc."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={submittingQc}
                onClick={() => handleQcDecision("REJECT")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <XCircle className="h-4 w-4" />
                Reject Lot
              </button>
              <button
                type="button"
                disabled={submittingQc}
                onClick={() => handleQcDecision("APPROVE")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve Quality
              </button>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

export default function WeighmentQualityPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-white animate-pulse" />}>
      <WeighmentQualityContent />
    </Suspense>
  );
}

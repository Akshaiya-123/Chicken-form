"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { ArrowRight, GitFork } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { DatePicker } from "@/components/forms/DatePicker";
import { ConfirmDialog } from "@/components/dialogs/ConfirmDialog";
import { formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const splitSchema = z.object({
  sourceGrowerBatchId: z.string().min(1, "Select a source grower batch"),
  transferDate: z.string().min(1, "Transfer date is required"),
  layer1Id: z.string().min(1, "Select Layer 1"),
  subBatch1Code: z.string().min(2, "Sub-batch 1 code required"),
  subBatch1Qty: z.coerce.number().int().positive("Must be > 0"),
  layer2Id: z.string().min(1, "Select Layer 2"),
  subBatch2Code: z.string().min(2, "Sub-batch 2 code required"),
  subBatch2Qty: z.coerce.number().int().positive("Must be > 0"),
  remarks: z.string().optional(),
});

export default function GrowerToLayerSplitPage() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const growersQuery = useApiQuery(() =>
    poultryService.getGrowers({ status: "ACTIVE", pageSize: 100 })
  );
  const layersQuery = useApiQuery(() =>
    poultryService.getLayerBuildings({ pageSize: 100 })
  );
  const historyQuery = useApiQuery(() =>
    poultryService.getGrowerTransfers({ type: "GROWER_TO_LAYER" })
  );

  const growers = Array.isArray(growersQuery.data)
    ? growersQuery.data
    : growersQuery.data?.items || [];
  const layers = Array.isArray(layersQuery.data)
    ? layersQuery.data
    : layersQuery.data?.items || [];
  const history = Array.isArray(historyQuery.data)
    ? historyQuery.data
    : historyQuery.data?.items || [];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(splitSchema),
    defaultValues: {
      sourceGrowerBatchId: "",
      transferDate: toInputDate(new Date()),
      layer1Id: "",
      subBatch1Code: "",
      subBatch1Qty: "",
      layer2Id: "",
      subBatch2Code: "",
      subBatch2Qty: "",
      remarks: "",
    },
  });

  const selectedBatchId = watch("sourceGrowerBatchId");
  const qty1 = Number(watch("subBatch1Qty") || 0);
  const qty2 = Number(watch("subBatch2Qty") || 0);
  const totalTransferred = qty1 + qty2;

  const sourceBatch = useMemo(
    () => growers.find((g) => String(g.id) === String(selectedBatchId)),
    [growers, selectedBatchId]
  );

  const availableQty = Number(
    sourceBatch?.survivalCount ?? sourceBatch?.availableCount ?? 0
  );
  const exceedsBalance = Boolean(sourceBatch) && totalTransferred > availableQty;

  const onValidateAndPrompt = (values) => {
    if (values.layer1Id === values.layer2Id) {
      toast.error("Please select two distinct Layer units (Layer 1 and Layer 2).");
      return;
    }
    if (exceedsBalance) {
      toast.error(
        `Total transferred quantity (${totalTransferred}) exceeds source grower batch balance (${availableQty}).`
      );
      return;
    }
    setPendingValues(values);
    setConfirmOpen(true);
  };

  const executeSplit = async () => {
    if (!pendingValues) return;
    setSubmitting(true);
    try {
      await poultryService.transferGrowerToLayers({
        sourceGrowerBatchId: pendingValues.sourceGrowerBatchId,
        transferDate: pendingValues.transferDate,
        remarks: pendingValues.remarks,
        allocations: [
          {
            layerId: pendingValues.layer1Id,
            subBatchCode: pendingValues.subBatch1Code,
            quantity: Number(pendingValues.subBatch1Qty),
          },
          {
            layerId: pendingValues.layer2Id,
            subBatchCode: pendingValues.subBatch2Code,
            quantity: Number(pendingValues.subBatch2Qty),
          },
        ],
      });
      toast.success("Grower batch split and allocated to Layer 1 & Layer 2.");
      setConfirmOpen(false);
      setPendingValues(null);
      reset();
      growersQuery.refetch();
      historyQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to execute grower-to-layer split.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grower-to-Layer Batch Split"
        subtitle="Split one grower batch into two sub-batches allocated to Layer 1 and Layer 2 while preserving lineage."
      />

      <form
        onSubmit={handleSubmit(onValidateAndPrompt)}
        className="rounded-xl border border-[#e2e8e1] bg-white p-5 sm:p-6 shadow-xs space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormSelect
            label="Source Grower Batch"
            name="sourceGrowerBatchId"
            required
            register={register}
            error={errors.sourceGrowerBatchId}
            options={growers.map((g) => ({
              value: String(g.id),
              label: `${g.batchCode} (Available: ${formatNumber(
                g.survivalCount ?? g.availableCount
              )})`,
            }))}
          />
          <DatePicker
            label="Transfer Date"
            name="transferDate"
            required
            register={register}
            error={errors.transferDate}
          />
          <div className="rounded-lg border border-[#e2e8e1] bg-[#f8faf7] px-4 py-2.5 flex flex-col justify-center">
            <span className="text-[11px] font-semibold uppercase text-[#5c6b61]">
              Available Grower Balance
            </span>
            <span className="text-lg font-bold text-[#14532d]">
              {sourceBatch ? `${formatNumber(availableQty)} birds` : "Select batch"}
            </span>
          </div>
        </div>

        {/* Two Sub-batch Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[#d4ddd3] bg-[#fafcf9] p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#14532d]">
              <GitFork className="h-4 w-4" />
              Sub-Batch 1 Allocation (Layer 1)
            </div>
            <FormSelect
              label="Target Layer 1"
              name="layer1Id"
              required
              register={register}
              error={errors.layer1Id}
              options={layers.map((l) => ({
                value: String(l.id),
                label: l.name || l.layerName,
              }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Sub-Batch 1 Code"
                name="subBatch1Code"
                required
                placeholder="e.g. L1-SB-01"
                register={register}
                error={errors.subBatch1Code}
              />
              <FormInput
                label="Quantity"
                name="subBatch1Qty"
                type="number"
                required
                register={register}
                error={errors.subBatch1Qty}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#d4ddd3] bg-[#fafcf9] p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#14532d]">
              <GitFork className="h-4 w-4" />
              Sub-Batch 2 Allocation (Layer 2)
            </div>
            <FormSelect
              label="Target Layer 2"
              name="layer2Id"
              required
              register={register}
              error={errors.layer2Id}
              options={layers.map((l) => ({
                value: String(l.id),
                label: l.name || l.layerName,
              }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Sub-Batch 2 Code"
                name="subBatch2Code"
                required
                placeholder="e.g. L2-SB-02"
                register={register}
                error={errors.subBatch2Code}
              />
              <FormInput
                label="Quantity"
                name="subBatch2Qty"
                type="number"
                required
                register={register}
                error={errors.subBatch2Qty}
              />
            </div>
          </div>
        </div>

        {/* Summary Validation Bar */}
        <div
          className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs ${
            exceedsBalance
              ? "border-red-300 bg-red-50 text-red-800"
              : "border-emerald-200 bg-[#ecfdf3] text-[#14532d]"
          }`}
        >
          <div className="flex flex-wrap items-center gap-4 font-medium">
            <span>Sub-batch 1: {formatNumber(qty1)}</span>
            <span>Sub-batch 2: {formatNumber(qty2)}</span>
            <span className="font-bold">
              Total Transferred: {formatNumber(totalTransferred)}
            </span>
          </div>
          {exceedsBalance ? (
            <span className="font-semibold">
              Exceeds available balance ({formatNumber(availableQty)})
            </span>
          ) : (
            sourceBatch && (
              <span>
                Remaining after split:{" "}
                <strong>{formatNumber(Math.max(0, availableQty - totalTransferred))}</strong>
              </span>
            )
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={exceedsBalance}
            className="inline-flex items-center gap-2 rounded-lg bg-[#14532d] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
          >
            Review &amp; Transfer Split
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Lineage / Parent-Child Relationships Table */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#1c2420]">
          Original Batch &amp; Sub-Batch Lineage History
        </h2>
        <DataTable
          columns={[
            { key: "transferDate", label: "Date", render: (r) => formatDate(r.transferDate) },
            { key: "sourceBatchCode", label: "Original Grower Batch" },
            { key: "subBatch1Code", label: "Sub-Batch 1 (Layer 1)" },
            { key: "subBatch1Qty", label: "Qty 1", align: "right", render: (r) => formatNumber(r.subBatch1Qty) },
            { key: "subBatch2Code", label: "Sub-Batch 2 (Layer 2)" },
            { key: "subBatch2Qty", label: "Qty 2", align: "right", render: (r) => formatNumber(r.subBatch2Qty) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "COMPLETED"} /> },
          ]}
          data={history}
          isLoading={historyQuery.isLoading}
          emptyTitle="No grower-to-layer splits yet"
          emptyDescription="Completed batch splits will preserve and show parent-child relationships here."
        />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Grower-to-Layer Split"
        message={`Transfer ${formatNumber(
          totalTransferred
        )} birds from ${sourceBatch?.batchCode || "grower batch"} into sub-batches ${
          pendingValues?.subBatch1Code
        } (${formatNumber(qty1)}) and ${pendingValues?.subBatch2Code} (${formatNumber(qty2)})?`}
        confirmLabel="Confirm Split"
        isLoading={submitting}
        onConfirm={executeSplit}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Eye, Factory } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatDate, formatWeight, toInputDate } from "@/utils/formatters";

const prodSchema = z.object({
  productionDate: z.string().min(1, "Date required"),
  formulaId: z.string().min(1, "Select feed formula"),
  productionQuantityTonnes: z.coerce.number().positive("Quantity must be > 0"),
  remarks: z.string().optional(),
});

export default function FeedProductionPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [impactPreview, setImpactPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getProductions(p), { page: 1, pageSize: 10 });
  const formulasQuery = useApiQuery(() => feedService.getFormulas({ pageSize: 100 }));

  const rows = Array.isArray(data) ? data : data?.items || [];
  const formulas = Array.isArray(formulasQuery.data)
    ? formulasQuery.data
    : formulasQuery.data?.items || [];

  const form = useForm({
    resolver: zodResolver(prodSchema),
    defaultValues: {
      productionDate: toInputDate(new Date()),
      formulaId: "",
      productionQuantityTonnes: 1,
      remarks: "",
    },
  });

  const handlePreviewImpact = async () => {
    const values = form.getValues();
    if (!values.formulaId || !values.productionQuantityTonnes) {
      toast.error("Select a formula and production quantity to preview stock impact.");
      return;
    }
    setPreviewLoading(true);
    try {
      const res = await feedService.previewProductionImpact(values);
      setImpactPreview(res?.data || null);
    } catch (err) {
      toast.error(err?.message || "Unable to fetch expected stock impact from backend.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCreateProduction = async (values) => {
    try {
      await feedService.createProduction(values);
      toast.success("Feed production submitted and confirmed by backend.");
      setModalOpen(false);
      setImpactPreview(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record feed production.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Feed Production"
        subtitle="Produce finished feed using approved formulas. Preview raw material deductions before backend confirmation."
        actions={
          <button
            type="button"
            onClick={() => {
              form.reset({
                productionDate: toInputDate(new Date()),
                formulaId: "",
                productionQuantityTonnes: 1,
                remarks: "",
              });
              setImpactPreview(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Factory className="h-4 w-4" />
            New Feed Production
          </button>
        }
      />

      <DataTable
        columns={[
          { key: "productionDate", label: "Date", render: (r) => formatDate(r.productionDate) },
          { key: "batchNumber", label: "Prod. Batch #", render: (r) => r.batchNumber || r.id },
          { key: "formulaName", label: "Formula Used" },
          { key: "rawMaterialConsumedKg", label: "Raw Material Consumed", align: "right", render: (r) => formatWeight(r.rawMaterialConsumedKg) },
          {
            key: "finishedFeedKg",
            label: "Finished Feed Produced",
            align: "right",
            render: (r) => (
              <span className="font-bold text-[#14532d]">
                {formatWeight(r.finishedFeedKg)}
              </span>
            ),
          },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "COMPLETED"} /> },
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Feed Production Batch"
        subtitle="Raw material deductions and finished feed additions are confirmed by the backend."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePreviewImpact}
              disabled={previewLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532d] bg-white px-4 py-2 text-xs font-semibold text-[#14532d] hover:bg-[#ecfdf3] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              {previewLoading ? "Calculating..." : "Preview Stock Impact"}
            </button>
            <button type="submit" form="feed-prod-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Confirm Production
            </button>
          </>
        }
      >
        <form id="feed-prod-form" onSubmit={form.handleSubmit(handleCreateProduction)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <DatePicker label="Production Date" name="productionDate" required register={form.register} />
            <FormSelect
              label="Feed Formula"
              name="formulaId"
              required
              register={form.register}
              error={form.formState.errors.formulaId}
              options={formulas.map((f) => ({ value: String(f.id), label: `${f.name} (v${f.version || 1})` }))}
            />
            <FormInput
              label="Quantity (Tonnes)"
              name="productionQuantityTonnes"
              type="number"
              step="0.1"
              required
              register={form.register}
              error={form.formState.errors.productionQuantityTonnes}
            />
          </div>

          {impactPreview && (
            <div className="rounded-xl border border-[#bbf7d0] bg-[#f8faf7] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#14532d]">
                Expected Stock Impact (Backend Preview)
              </p>
              <p>
                Expected Finished Feed Addition:{" "}
                <strong>{formatWeight(impactPreview.finishedFeedKg)}</strong>
              </p>
              {Array.isArray(impactPreview.consumptions) && (
                <ul className="divide-y divide-[#e2e8e1] pt-1">
                  {impactPreview.consumptions.map((c, i) => (
                    <li key={i} className="py-1.5 flex justify-between">
                      <span>{c.materialName}</span>
                      <span>
                        Deduct {formatWeight(c.requiredKg)} (Avail:{" "}
                        {formatWeight(c.availableKg)})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </form>
      </FormModal>
    </div>
  );
}

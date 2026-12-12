"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Layers, Plus } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const prodSchema = z.object({
  productionDate: z.string().min(1, "Date is required"),
  layerId: z.string().min(1, "Layer is required"),
  batchId: z.string().min(1, "Batch is required"),
  singleYolkEggs: z.coerce.number().int().min(0),
  doubleYolkEggs: z.coerce.number().int().min(0),
  crackedEggs: z.coerce.number().int().min(0),
  rottenEggs: z.coerce.number().int().min(0),
  remarks: z.string().optional(),
});

export default function EggProductionPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getEggProduction(p), {
      page: 1,
      pageSize: 10,
      layerId: "",
      batchId: "",
      date: "",
    });

  const layersQuery = useApiQuery(() =>
    poultryService.getLayerBuildings({ pageSize: 100 })
  );
  const layerBatchesQuery = useApiQuery(() =>
    poultryService.getLayers({ pageSize: 100 })
  );

  const rows = Array.isArray(data) ? data : data?.items || [];
  const buildings = Array.isArray(layersQuery.data)
    ? layersQuery.data
    : layersQuery.data?.items || [];
  const batches = Array.isArray(layerBatchesQuery.data)
    ? layerBatchesQuery.data
    : layerBatchesQuery.data?.items || [];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(prodSchema),
    defaultValues: {
      productionDate: toInputDate(new Date()),
      layerId: "",
      batchId: "",
      singleYolkEggs: 0,
      doubleYolkEggs: 0,
      crackedEggs: 0,
      rottenEggs: 0,
      remarks: "",
    },
  });

  const previewTotal =
    Number(watch("singleYolkEggs") || 0) +
    Number(watch("doubleYolkEggs") || 0) +
    Number(watch("crackedEggs") || 0) +
    Number(watch("rottenEggs") || 0);

  const onSubmit = async (values) => {
    try {
      await poultryService.createEggProduction(values);
      toast.success("Egg production submitted for verification.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to submit egg production.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Egg Production Management"
        subtitle="Record layer-wise and batch-wise daily egg counts across single yolk, double yolk, cracked, and rotten categories."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/poultry/daily-entry"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532d] bg-white px-3.5 py-2 text-xs font-semibold text-[#14532d] hover:bg-[#ecfdf3]"
            >
              <Layers className="h-4 w-4" />
              All-Layer Bulk Daily Entry
            </Link>
            <button
              type="button"
              onClick={() => {
                reset({
                  productionDate: toInputDate(new Date()),
                  layerId: "",
                  batchId: "",
                  singleYolkEggs: 0,
                  doubleYolkEggs: 0,
                  crackedEggs: 0,
                  rottenEggs: 0,
                  remarks: "",
                });
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Egg Production
            </button>
          </div>
        }
      />

      <FilterPanel
        onReset={() =>
          setParams({ page: 1, layerId: "", batchId: "", date: "" })
        }
      >
        <div className="w-44">
          <FormSelect
            name="layerFilter"
            value={params.layerId}
            onChange={(e) => setParams({ layerId: e.target.value, page: 1 })}
            placeholder="All Layers"
            options={buildings.map((b) => ({ value: String(b.id), label: b.name }))}
          />
        </div>
        <div className="w-44">
          <FormSelect
            name="batchFilter"
            value={params.batchId}
            onChange={(e) => setParams({ batchId: e.target.value, page: 1 })}
            placeholder="All Batches"
            options={batches.map((b) => ({
              value: String(b.id),
              label: b.batchCode,
            }))}
          />
        </div>
        <div>
          <input
            type="date"
            value={params.date}
            onChange={(e) => setParams({ date: e.target.value, page: 1 })}
            className="rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-xs text-[#1c2420]"
          />
        </div>
      </FilterPanel>

      <DataTable
        columns={[
          { key: "productionDate", label: "Date", render: (r) => formatDate(r.productionDate) },
          { key: "layerName", label: "Layer" },
          { key: "batchCode", label: "Batch" },
          { key: "singleYolkEggs", label: "Single Yolk", align: "right", render: (r) => formatNumber(r.singleYolkEggs) },
          { key: "doubleYolkEggs", label: "Double Yolk", align: "right", render: (r) => formatNumber(r.doubleYolkEggs) },
          { key: "crackedEggs", label: "Cracked", align: "right", render: (r) => formatNumber(r.crackedEggs) },
          { key: "rottenEggs", label: "Rotten", align: "right", render: (r) => formatNumber(r.rottenEggs) },
          {
            key: "totalEggs",
            label: "Total Eggs",
            align: "right",
            render: (r) => (
              <span className="font-bold text-[#14532d]">
                {formatNumber(r.totalEggs)}
              </span>
            ),
          },
          { key: "status", label: "Verification", render: (r) => <StatusBadge status={r.verificationStatus || r.status || "PENDING"} /> },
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
        title="Daily Egg Production Entry"
        subtitle="Submitted quantities require stock verification before updating finalized egg stock."
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="egg-prod-form" disabled={isSubmitting} className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              {isSubmitting ? "Submitting..." : "Submit Entry"}
            </button>
          </>
        }
      >
        <form id="egg-prod-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DatePicker label="Production Date" name="productionDate" required register={register} error={errors.productionDate} />
          <FormSelect
            label="Layer"
            name="layerId"
            required
            register={register}
            error={errors.layerId}
            options={buildings.map((b) => ({ value: String(b.id), label: b.name }))}
          />
          <FormSelect
            label="Batch"
            name="batchId"
            required
            register={register}
            error={errors.batchId}
            options={batches.map((b) => ({
              value: String(b.id),
              label: `${b.batchCode} (${b.layerName || ""})`,
            }))}
            className="sm:col-span-2"
          />
          <FormInput label="Single Yolk Eggs" name="singleYolkEggs" type="number" required register={register} />
          <FormInput label="Double Yolk Eggs" name="doubleYolkEggs" type="number" required register={register} />
          <FormInput label="Cracked Eggs" name="crackedEggs" type="number" required register={register} />
          <FormInput label="Rotten Eggs" name="rottenEggs" type="number" required register={register} />
          <div className="sm:col-span-2 rounded-lg border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="font-medium text-[#14532d]">Total Egg Count (Entered)</span>
            <span className="text-base font-bold text-[#14532d]">{formatNumber(previewTotal)}</span>
          </div>
          <FormTextarea label="Remarks" name="remarks" register={register} className="sm:col-span-2" />
        </form>
      </FormModal>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { ArrowRightLeft, Eye, GitFork, Skull } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const transferSchema = z.object({
  chickBatchId: z.string().min(1, "Select a source chick batch"),
  growerBatchCode: z.string().min(2, "Grower batch code is required"),
  transferDate: z.string().min(1, "Transfer date is required"),
  henCount: z.coerce.number().int().min(0, "Cannot be negative"),
  cockCount: z.coerce.number().int().min(0, "Cannot be negative"),
  remarks: z.string().optional(),
});

const mortalitySchema = z.object({
  date: z.string().min(1, "Date is required"),
  henMortality: z.coerce.number().int().min(0),
  cockMortality: z.coerce.number().int().min(0),
  reason: z.string().min(2, "Reason is required"),
});

export default function GrowerManagementPage() {
  const [modalMode, setModalMode] = useState(null); // 'transfer' | 'mortality' | 'details'
  const [selected, setSelected] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getGrowers(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });

  const chicksQuery = useApiQuery(() =>
    poultryService.getChicks({ status: "ACTIVE", pageSize: 100 })
  );
  const transfersQuery = useApiQuery(() => poultryService.getGrowerTransfers());

  const rows = Array.isArray(data) ? data : data?.items || [];
  const chickBatches = Array.isArray(chicksQuery.data)
    ? chicksQuery.data
    : chicksQuery.data?.items || [];
  const transferHistory = Array.isArray(transfersQuery.data)
    ? transfersQuery.data
    : transfersQuery.data?.items || [];

  const transferForm = useForm({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      chickBatchId: "",
      growerBatchCode: "",
      transferDate: toInputDate(new Date()),
      henCount: 0,
      cockCount: 0,
      remarks: "",
    },
  });

  const mortalityForm = useForm({
    resolver: zodResolver(mortalitySchema),
    defaultValues: {
      date: toInputDate(new Date()),
      henMortality: 0,
      cockMortality: 0,
      reason: "",
    },
  });

  const handleTransferFromChick = async (values) => {
    try {
      await poultryService.transferChickToGrower(values);
      toast.success("Chick batch transferred to grower stage.");
      setModalMode(null);
      refetch();
      transfersQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to transfer chicks to grower.");
    }
  };

  const handleRecordMortality = async (values) => {
    try {
      await poultryService.recordGrowerMortality(selected.id, values);
      toast.success("Grower mortality recorded.");
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record grower mortality.");
    }
  };

  const columns = [
    { key: "batchCode", label: "Grower Batch" },
    { key: "sourceChickBatchCode", label: "Source Chick Batch" },
    {
      key: "henCount",
      label: "Hens",
      align: "right",
      render: (r) => formatNumber(r.henCount),
    },
    {
      key: "cockCount",
      label: "Cocks",
      align: "right",
      render: (r) => formatNumber(r.cockCount),
    },
    {
      key: "survivalCount",
      label: "Survival Count",
      align: "right",
      render: (r) => (
        <span className="font-semibold text-[#14532d]">
          {formatNumber(r.survivalCount ?? r.availableCount)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <StatusBadge status={r.status || "ACTIVE"} />,
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelected(r);
              setModalMode("details");
            }}
            className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
            title="Batch Details"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSelected(r);
              mortalityForm.reset({
                date: toInputDate(new Date()),
                henMortality: 0,
                cockMortality: 0,
                reason: "",
              });
              setModalMode("mortality");
            }}
            className="rounded-md border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
            title="Daily Mortality"
          >
            <Skull className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grower Management"
        subtitle="Manage grower batches, chick-to-grower transfers, hen/cock categorization, mortality, and survival counts."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                transferForm.reset({
                  chickBatchId: "",
                  growerBatchCode: "",
                  transferDate: toInputDate(new Date()),
                  henCount: 0,
                  cockCount: 0,
                  remarks: "",
                });
                setModalMode("transfer");
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              <ArrowRightLeft className="h-4 w-4" />
              Chick-to-Grower Transfer
            </button>
            <Link
              href="/poultry/growers/transfer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#14532d] bg-white px-3.5 py-2 text-xs font-semibold text-[#14532d] hover:bg-[#ecfdf3]"
            >
              <GitFork className="h-4 w-4" />
              Grower-to-Layer Split
            </Link>
          </div>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search grower batch..."
        />
      </FilterPanel>

      <DataTable
        columns={columns}
        data={rows}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        pagination={
          meta || { page: params.page, pageSize: params.pageSize, total: rows.length }
        }
        onPageChange={(page) => setParams({ page })}
      />

      {/* Transfer History */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#1c2420]">
          Recent Transfer History
        </h2>
        <DataTable
          columns={[
            { key: "transferDate", label: "Date", render: (r) => formatDate(r.transferDate) },
            { key: "sourceBatchCode", label: "Source Batch" },
            { key: "targetBatchCode", label: "Target / Sub-Batches" },
            { key: "quantity", label: "Transferred Qty", align: "right", render: (r) => formatNumber(r.quantity) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "COMPLETED"} /> },
          ]}
          data={transferHistory}
          isLoading={transfersQuery.isLoading}
          emptyTitle="No transfers recorded"
          emptyDescription="Chick-to-grower and grower-to-layer transfer records will appear here."
        />
      </div>

      {/* Chick-to-Grower Transfer Modal */}
      <FormModal
        open={modalMode === "transfer"}
        onClose={() => setModalMode(null)}
        title="Chick-to-Grower Transfer"
        subtitle="Categorize transferred chicks into Hens and Cocks."
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs font-medium text-[#4a5a50] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="chick-grower-form"
              className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              Confirm Transfer
            </button>
          </>
        }
      >
        <form
          id="chick-grower-form"
          onSubmit={transferForm.handleSubmit(handleTransferFromChick)}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <FormSelect
            label="Source Chick Batch"
            name="chickBatchId"
            required
            register={transferForm.register}
            error={transferForm.formState.errors.chickBatchId}
            options={chickBatches.map((c) => ({
              value: String(c.id),
              label: `${c.batchCode} (Avail: ${formatNumber(c.remainingCount)})`,
            }))}
            className="sm:col-span-2"
          />
          <FormInput
            label="New Grower Batch Code"
            name="growerBatchCode"
            required
            placeholder="e.g. GRW-2026-01"
            register={transferForm.register}
            error={transferForm.formState.errors.growerBatchCode}
          />
          <DatePicker
            label="Transfer Date"
            name="transferDate"
            required
            register={transferForm.register}
            error={transferForm.formState.errors.transferDate}
          />
          <FormInput
            label="Hen Count"
            name="henCount"
            type="number"
            required
            register={transferForm.register}
            error={transferForm.formState.errors.henCount}
          />
          <FormInput
            label="Cock Count"
            name="cockCount"
            type="number"
            required
            register={transferForm.register}
            error={transferForm.formState.errors.cockCount}
          />
          <FormTextarea
            label="Remarks"
            name="remarks"
            register={transferForm.register}
            className="sm:col-span-2"
          />
        </form>
      </FormModal>

      {/* Grower Mortality Modal */}
      <FormModal
        open={modalMode === "mortality"}
        onClose={() => setModalMode(null)}
        title={`Grower Daily Mortality – ${selected?.batchCode || ""}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs font-medium text-[#4a5a50] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="grower-mortality-form"
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              Submit Mortality
            </button>
          </>
        }
      >
        <form
          id="grower-mortality-form"
          onSubmit={mortalityForm.handleSubmit(handleRecordMortality)}
          className="space-y-4"
        >
          <DatePicker
            label="Date"
            name="date"
            required
            register={mortalityForm.register}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Hen Mortality"
              name="henMortality"
              type="number"
              register={mortalityForm.register}
            />
            <FormInput
              label="Cock Mortality"
              name="cockMortality"
              type="number"
              register={mortalityForm.register}
            />
          </div>
          <FormTextarea
            label="Reason"
            name="reason"
            required
            register={mortalityForm.register}
            error={mortalityForm.formState.errors.reason}
          />
        </form>
      </FormModal>

      {/* Details Modal */}
      <FormModal
        open={modalMode === "details"}
        onClose={() => setModalMode(null)}
        title={`Grower Batch – ${selected?.batchCode || ""}`}
      >
        {selected && (
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Source Chick Batch</p>
              <p className="font-semibold mt-0.5">{selected.sourceChickBatchCode || "—"}</p>
            </div>
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Survival Count</p>
              <p className="font-bold text-[#14532d] mt-0.5">
                {formatNumber(selected.survivalCount ?? selected.availableCount)}
              </p>
            </div>
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Hens</p>
              <p className="font-semibold mt-0.5">{formatNumber(selected.henCount)}</p>
            </div>
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Cocks</p>
              <p className="font-semibold mt-0.5">{formatNumber(selected.cockCount)}</p>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

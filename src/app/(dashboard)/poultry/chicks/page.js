"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Eye, Pencil, Plus, Skull } from "lucide-react";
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

const chickSchema = z.object({
  batchCode: z.string().min(2, "Batch code is required"),
  purchaseDate: z.string().min(1, "Purchase date is required"),
  supplierName: z.string().min(2, "Supplier is required"),
  quantityReceived: z.coerce.number().int().positive("Must be > 0"),
  breed: z.string().optional(),
  notes: z.string().optional(),
});

const mortalitySchema = z.object({
  date: z.string().min(1, "Date is required"),
  count: z.coerce.number().int().positive("Mortality count must be > 0"),
  reason: z.string().min(2, "Reason is required"),
});

export default function ChickManagementPage() {
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | 'details' | 'mortality'
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchDetails, setBatchDetails] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getChicks(p), {
      page: 1,
      pageSize: 10,
      search: "",
      status: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];

  const batchForm = useForm({
    resolver: zodResolver(chickSchema),
    defaultValues: {
      batchCode: "",
      purchaseDate: toInputDate(new Date()),
      supplierName: "",
      quantityReceived: "",
      breed: "",
      notes: "",
    },
  });

  const mortalityForm = useForm({
    resolver: zodResolver(mortalitySchema),
    defaultValues: {
      date: toInputDate(new Date()),
      count: "",
      reason: "",
    },
  });

  const openAdd = () => {
    setSelectedBatch(null);
    batchForm.reset({
      batchCode: "",
      purchaseDate: toInputDate(new Date()),
      supplierName: "",
      quantityReceived: "",
      breed: "",
      notes: "",
    });
    setModalMode("add");
  };

  const openEdit = (batch) => {
    setSelectedBatch(batch);
    batchForm.reset({
      batchCode: batch.batchCode || "",
      purchaseDate: toInputDate(batch.purchaseDate),
      supplierName: batch.supplierName || "",
      quantityReceived: batch.quantityReceived ?? "",
      breed: batch.breed || "",
      notes: batch.notes || "",
    });
    setModalMode("edit");
  };

  const openDetails = async (batch) => {
    setSelectedBatch(batch);
    setBatchDetails(batch);
    setModalMode("details");
    try {
      const res = await poultryService.getChickById(batch.id);
      if (res?.data) setBatchDetails(res.data);
    } catch {
      // keep summary row data
    }
  };

  const openMortality = (batch) => {
    setSelectedBatch(batch);
    mortalityForm.reset({
      date: toInputDate(new Date()),
      count: "",
      reason: "",
    });
    setModalMode("mortality");
  };

  const handleSaveBatch = async (values) => {
    try {
      if (modalMode === "edit" && selectedBatch) {
        await poultryService.updateChickBatch(selectedBatch.id, values);
        toast.success("Chick batch updated.");
      } else {
        await poultryService.createChickBatch(values);
        toast.success("Chick batch added.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save chick batch.");
    }
  };

  const handleRecordMortality = async (values) => {
    try {
      await poultryService.recordChickMortality(selectedBatch.id, values);
      toast.success("Daily mortality recorded.");
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record mortality.");
    }
  };

  const columns = [
    { key: "batchCode", label: "Batch Code", sortable: true },
    {
      key: "purchaseDate",
      label: "Purchase Date",
      render: (r) => formatDate(r.purchaseDate),
    },
    { key: "supplierName", label: "Supplier" },
    {
      key: "quantityReceived",
      label: "Qty Received",
      align: "right",
      render: (r) => formatNumber(r.quantityReceived),
    },
    {
      key: "totalMortality",
      label: "Mortality",
      align: "right",
      render: (r) => formatNumber(r.totalMortality ?? r.dailyMortality ?? 0),
    },
    {
      key: "remainingCount",
      label: "Remaining Chicks",
      align: "right",
      render: (r) => (
        <span className="font-semibold text-[#14532d]">
          {formatNumber(r.remainingCount)}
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
            onClick={() => openDetails(r)}
            className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
            title="Batch Details & History"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
            title="Edit Batch"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openMortality(r)}
            className="rounded-md border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100 cursor-pointer"
            title="Record Daily Mortality"
          >
            <Skull className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Chick Management"
        subtitle="Manage chick batches, suppliers, daily mortality, remaining counts, and batch history."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Chick Batch
          </button>
        }
      />

      <FilterPanel
        onReset={() =>
          setParams({ page: 1, search: "", status: "" })
        }
      >
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search batch code or supplier..."
        />
        <div className="w-44">
          <FormSelect
            name="statusFilter"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value, page: 1 })}
            placeholder="All Statuses"
            options={[
              { value: "ACTIVE", label: "Active" },
              { value: "TRANSFERRED", label: "Transferred" },
              { value: "CLOSED", label: "Closed" },
            ]}
          />
        </div>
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

      {/* Add / Edit Modal */}
      <FormModal
        open={modalMode === "add" || modalMode === "edit"}
        onClose={() => setModalMode(null)}
        title={modalMode === "edit" ? "Edit Chick Batch" : "Add Chick Batch"}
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
              form="chick-batch-form"
              disabled={batchForm.formState.isSubmitting}
              className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              {batchForm.formState.isSubmitting ? "Saving..." : "Save Batch"}
            </button>
          </>
        }
      >
        <form
          id="chick-batch-form"
          onSubmit={batchForm.handleSubmit(handleSaveBatch)}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <FormInput
            label="Batch Code"
            name="batchCode"
            required
            placeholder="e.g. CHK-2026-01"
            register={batchForm.register}
            error={batchForm.formState.errors.batchCode}
          />
          <DatePicker
            label="Purchase Date"
            name="purchaseDate"
            required
            register={batchForm.register}
            error={batchForm.formState.errors.purchaseDate}
          />
          <FormInput
            label="Supplier Name"
            name="supplierName"
            required
            placeholder="Hatchery / supplier name"
            register={batchForm.register}
            error={batchForm.formState.errors.supplierName}
          />
          <FormInput
            label="Quantity Received"
            name="quantityReceived"
            type="number"
            required
            register={batchForm.register}
            error={batchForm.formState.errors.quantityReceived}
          />
          <FormInput
            label="Breed / Strain"
            name="breed"
            placeholder="e.g. BV-300"
            register={batchForm.register}
            className="sm:col-span-2"
          />
          <FormTextarea
            label="Notes"
            name="notes"
            register={batchForm.register}
            className="sm:col-span-2"
          />
        </form>
      </FormModal>

      {/* Daily Mortality Modal */}
      <FormModal
        open={modalMode === "mortality"}
        onClose={() => setModalMode(null)}
        title={`Record Daily Mortality – ${selectedBatch?.batchCode || ""}`}
        subtitle={`Remaining chickens: ${formatNumber(selectedBatch?.remainingCount)}`}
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
              form="chick-mortality-form"
              disabled={mortalityForm.formState.isSubmitting}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              Record Mortality
            </button>
          </>
        }
      >
        <form
          id="chick-mortality-form"
          onSubmit={mortalityForm.handleSubmit(handleRecordMortality)}
          className="space-y-4"
        >
          <DatePicker
            label="Date"
            name="date"
            required
            register={mortalityForm.register}
            error={mortalityForm.formState.errors.date}
          />
          <FormInput
            label="Mortality Count"
            name="count"
            type="number"
            required
            register={mortalityForm.register}
            error={mortalityForm.formState.errors.count}
          />
          <FormTextarea
            label="Cause / Remarks"
            name="reason"
            required
            register={mortalityForm.register}
            error={mortalityForm.formState.errors.reason}
          />
        </form>
      </FormModal>

      {/* Batch Details & History Modal */}
      <FormModal
        open={modalMode === "details"}
        onClose={() => setModalMode(null)}
        title={`Batch Details – ${batchDetails?.batchCode || ""}`}
        size="lg"
      >
        {batchDetails && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-[#e2e8e1] bg-[#f8faf7] p-4 text-xs">
              <div>
                <p className="text-[#64746b]">Purchase Date</p>
                <p className="font-semibold mt-0.5">
                  {formatDate(batchDetails.purchaseDate)}
                </p>
              </div>
              <div>
                <p className="text-[#64746b]">Supplier</p>
                <p className="font-semibold mt-0.5">{batchDetails.supplierName}</p>
              </div>
              <div>
                <p className="text-[#64746b]">Qty Received</p>
                <p className="font-semibold mt-0.5">
                  {formatNumber(batchDetails.quantityReceived)}
                </p>
              </div>
              <div>
                <p className="text-[#64746b]">Remaining Count</p>
                <p className="font-bold text-[#14532d] mt-0.5">
                  {formatNumber(batchDetails.remainingCount)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#5c6b61] mb-2">
                Batch History
              </h4>
              {Array.isArray(batchDetails.history) && batchDetails.history.length > 0 ? (
                <div className="divide-y divide-[#eef2ed] rounded-xl border border-[#e2e8e1]">
                  {batchDetails.history.map((h, i) => (
                    <div key={h.id || i} className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <div>
                        <p className="font-medium text-[#1c2420]">{h.event || h.action}</p>
                        {h.remarks && <p className="text-[#5c6b61]">{h.remarks}</p>}
                      </div>
                      <span className="text-[#64746b]">{formatDate(h.date || h.createdAt)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64746b]">
                  No historical events recorded yet for this batch.
                </p>
              )}
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

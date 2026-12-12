"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Plus } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatCurrency, formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const vaccineSchema = z.object({
  vaccineName: z.string().min(2, "Vaccine name required"),
  batchOrLayer: z.string().min(1, "Batch or layer required"),
  dateAdministered: z.string().min(1, "Date administered required"),
  quantity: z.coerce.number().positive("Quantity must be > 0"),
  nextDueDate: z.string().optional(),
  relatedExpense: z.coerce.number().min(0),
  remarks: z.string().optional(),
});

export default function VaccineManagementPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getVaccines(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];
  const form = useForm({
    resolver: zodResolver(vaccineSchema),
    defaultValues: {
      vaccineName: "",
      batchOrLayer: "",
      dateAdministered: toInputDate(new Date()),
      quantity: "",
      nextDueDate: "",
      relatedExpense: 0,
      remarks: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      await poultryService.createVaccineRecord(values);
      toast.success("Vaccination record saved.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save vaccination record.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Vaccine Management"
        subtitle="Track vaccine administration by batch/layer, dosages, next due dates, and vaccination expenses."
        actions={
          <button
            type="button"
            onClick={() => {
              form.reset({
                vaccineName: "",
                batchOrLayer: "",
                dateAdministered: toInputDate(new Date()),
                quantity: "",
                nextDueDate: "",
                relatedExpense: 0,
                remarks: "",
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Record Vaccination
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search vaccine or batch/layer..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "vaccineName", label: "Vaccine Name" },
          { key: "batchOrLayer", label: "Batch / Layer" },
          { key: "dateAdministered", label: "Date Administered", render: (r) => formatDate(r.dateAdministered) },
          { key: "quantity", label: "Quantity", align: "right", render: (r) => formatNumber(r.quantity) },
          { key: "nextDueDate", label: "Next Due Date", render: (r) => formatDate(r.nextDueDate) },
          { key: "relatedExpense", label: "Expense", align: "right", render: (r) => formatCurrency(r.relatedExpense) },
          { key: "status", label: "Schedule", render: (r) => <StatusBadge status={r.status || "COMPLETED"} /> },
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
        title="Record Vaccine Administration"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="vaccine-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Record
            </button>
          </>
        }
      >
        <form id="vaccine-form" onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Vaccine Name" name="vaccineName" required register={form.register} error={form.formState.errors.vaccineName} />
          <FormInput label="Batch / Layer" name="batchOrLayer" required placeholder="e.g. Layer 1 / CHK-01" register={form.register} error={form.formState.errors.batchOrLayer} />
          <DatePicker label="Date Administered" name="dateAdministered" required register={form.register} />
          <FormInput label="Quantity / Doses" name="quantity" type="number" required register={form.register} error={form.formState.errors.quantity} />
          <DatePicker label="Next Due Date" name="nextDueDate" register={form.register} />
          <FormInput label="Related Expense (₹)" name="relatedExpense" type="number" step="0.01" register={form.register} />
          <FormTextarea label="Remarks" name="remarks" register={form.register} className="sm:col-span-2" />
        </form>
      </FormModal>
    </div>
  );
}

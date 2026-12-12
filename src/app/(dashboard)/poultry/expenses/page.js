"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Paperclip, Plus } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PAYMENT_METHODS } from "@/constants/statuses";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatCurrency, formatDate, toInputDate } from "@/utils/formatters";

const EXPENSE_CATEGORIES = [
  { value: "ELECTRICITY", label: "Electricity & Utilities" },
  { value: "LABOUR_WAGES", label: "Labour & Wages" },
  { value: "MAINTENANCE", label: "Shed Maintenance" },
  { value: "MEDICINE", label: "Medicine & Biosecurity" },
  { value: "TRANSPORT", label: "Transport & Fuel" },
  { value: "OTHER", label: "Other Operational Expense" },
];

const expenseSchema = z.object({
  category: z.string().min(1, "Category required"),
  expenseDate: z.string().min(1, "Date required"),
  amount: z.coerce.number().positive("Amount must be > 0"),
  paymentMethod: z.string().min(1, "Payment method required"),
  paymentReference: z.string().optional(),
  description: z.string().min(2, "Description required"),
  attachmentName: z.string().optional(),
});

export default function ExpenseManagementPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getExpenses(p), {
      page: 1,
      pageSize: 10,
      search: "",
      category: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];
  const form = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: "",
      expenseDate: toInputDate(new Date()),
      amount: "",
      paymentMethod: "CASH",
      paymentReference: "",
      description: "",
      attachmentName: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      await poultryService.createExpense(values);
      toast.success("Expense recorded.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record expense.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Expense Management"
        subtitle="Record farm operational expenses, payment details, supporting attachments, and expense history."
        actions={
          <button
            type="button"
            onClick={() => {
              form.reset({
                category: "",
                expenseDate: toInputDate(new Date()),
                amount: "",
                paymentMethod: "CASH",
                paymentReference: "",
                description: "",
                attachmentName: "",
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Expense
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "", category: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search description or reference..."
        />
        <div className="w-48">
          <FormSelect
            name="catFilter"
            value={params.category}
            onChange={(e) => setParams({ category: e.target.value, page: 1 })}
            placeholder="All Categories"
            options={EXPENSE_CATEGORIES}
          />
        </div>
      </FilterPanel>

      <DataTable
        columns={[
          { key: "expenseDate", label: "Date", render: (r) => formatDate(r.expenseDate) },
          { key: "category", label: "Category" },
          { key: "description", label: "Description" },
          { key: "paymentMethod", label: "Payment Details", render: (r) => `${r.paymentMethod || "—"} ${r.paymentReference ? `(${r.paymentReference})` : ""}` },
          {
            key: "attachmentUrl",
            label: "Attachment",
            render: (r) =>
              r.attachmentUrl || r.attachmentName ? (
                <span className="inline-flex items-center gap-1 text-xs text-[#14532d]">
                  <Paperclip className="h-3.5 w-3.5" />
                  {r.attachmentName || "Attached"}
                </span>
              ) : (
                "—"
              ),
          },
          {
            key: "amount",
            label: "Amount",
            align: "right",
            render: (r) => (
              <span className="font-semibold text-[#1c2420]">
                {formatCurrency(r.amount)}
              </span>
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Farm Expense"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="expense-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Expense
            </button>
          </>
        }
      >
        <form id="expense-form" onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect label="Expense Category" name="category" required register={form.register} error={form.formState.errors.category} options={EXPENSE_CATEGORIES} />
          <DatePicker label="Expense Date" name="expenseDate" required register={form.register} />
          <FormInput label="Amount (₹)" name="amount" type="number" step="0.01" required register={form.register} error={form.formState.errors.amount} />
          <FormSelect label="Payment Method" name="paymentMethod" required register={form.register} options={PAYMENT_METHODS.filter((m) => m.value !== "CREDIT")} />
          <FormInput label="Payment Reference" name="paymentReference" placeholder="Voucher / UTR / Cheque #" register={form.register} />
          <FormInput label="Attachment Reference" name="attachmentName" placeholder="Bill filename / receipt ref" register={form.register} />
          <FormTextarea label="Description" name="description" required register={form.register} error={form.formState.errors.description} className="sm:col-span-2" />
        </form>
      </FormModal>
    </div>
  );
}

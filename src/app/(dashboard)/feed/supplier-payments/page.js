"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Plus } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PAYMENT_METHODS } from "@/constants/statuses";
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
import { formatCurrency, formatDate, toInputDate } from "@/utils/formatters";

const paymentSchema = z.object({
  supplierId: z.string().min(1, "Select supplier"),
  purchaseId: z.string().optional(),
  paymentDate: z.string().min(1, "Payment date required"),
  paidAmount: z.coerce.number().positive("Paid amount must be > 0"),
  paymentMethod: z.string().min(1, "Payment method required"),
  referenceNumber: z.string().optional(),
  remarks: z.string().optional(),
});

export default function SupplierPaymentsPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getSupplierPayments(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });
  const suppliersQuery = useApiQuery(() => feedService.getSuppliers({ pageSize: 200 }));
  const purchasesQuery = useApiQuery(() => feedService.getPurchases({ pageSize: 200 }));

  const rows = Array.isArray(data) ? data : data?.items || [];
  const suppliers = Array.isArray(suppliersQuery.data)
    ? suppliersQuery.data
    : suppliersQuery.data?.items || [];
  const purchases = Array.isArray(purchasesQuery.data)
    ? purchasesQuery.data
    : purchasesQuery.data?.items || [];

  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      supplierId: "",
      purchaseId: "",
      paymentDate: toInputDate(new Date()),
      paidAmount: "",
      paymentMethod: "BANK_TRANSFER",
      referenceNumber: "",
      remarks: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      await feedService.createSupplierPayment(values);
      toast.success("Supplier payment recorded.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record supplier payment.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Supplier Receipts & Payments"
        subtitle="Record supplier payments against approved purchase bills and track pending payables."
        actions={
          <button
            type="button"
            onClick={() => {
              form.reset({
                supplierId: "",
                purchaseId: "",
                paymentDate: toInputDate(new Date()),
                paidAmount: "",
                paymentMethod: "BANK_TRANSFER",
                referenceNumber: "",
                remarks: "",
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Record Supplier Payment
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search supplier, PO #, or reference..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "paymentDate", label: "Payment Date", render: (r) => formatDate(r.paymentDate) },
          { key: "supplierName", label: "Supplier" },
          { key: "purchaseNumber", label: "Purchase Ref", render: (r) => r.purchaseNumber || "On Account" },
          { key: "paymentMethod", label: "Method" },
          { key: "paidAmount", label: "Paid Amount", align: "right", render: (r) => formatCurrency(r.paidAmount) },
          { key: "pendingAmount", label: "Pending Balance", align: "right", render: (r) => formatCurrency(r.pendingAmount) },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "PAID"} /> },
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
        title="Record Supplier Payment"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="sup-pay-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Payment
            </button>
          </>
        }
      >
        <form id="sup-pay-form" onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            label="Supplier"
            name="supplierId"
            required
            register={form.register}
            error={form.formState.errors.supplierId}
            options={suppliers.map((s) => ({
              value: String(s.id),
              label: `${s.name} (Due: ${formatCurrency(s.outstandingBalance ?? 0)})`,
            }))}
          />
          <FormSelect
            label="Purchase Reference"
            name="purchaseId"
            register={form.register}
            placeholder="Optional PO reference"
            options={purchases.map((p) => ({
              value: String(p.id),
              label: `${p.purchaseNumber || p.id} – ${p.materialName}`,
            }))}
          />
          <DatePicker label="Payment Date" name="paymentDate" required register={form.register} />
          <FormInput label="Paid Amount (₹)" name="paidAmount" type="number" step="0.01" required register={form.register} error={form.formState.errors.paidAmount} />
          <FormSelect
            label="Payment Method"
            name="paymentMethod"
            required
            register={form.register}
            options={PAYMENT_METHODS.filter((m) => m.value !== "CREDIT")}
          />
          <FormInput label="Transaction / Cheque Ref" name="referenceNumber" register={form.register} />
          <FormTextarea label="Remarks" name="remarks" register={form.register} className="sm:col-span-2" />
        </form>
      </FormModal>
    </div>
  );
}

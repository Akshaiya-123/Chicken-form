"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { IndianRupee, Plus, Printer } from "lucide-react";
import { salesService } from "@/services/sales.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { EGG_CATEGORIES, PAYMENT_METHODS } from "@/constants/statuses";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { DatePicker } from "@/components/forms/DatePicker";
import { InvoicePreview } from "@/components/common/InvoicePreview";
import { ReceiptModal } from "@/features/sales/ReceiptModal";
import { formatCurrency, formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const directSchema = z.object({
  customerId: z.string().min(1, "Select direct customer"),
  billDate: z.string().min(1, "Bill date required"),
  eggCategory: z.string().min(1, "Egg category required"),
  quantity: z.coerce.number().int().positive("Quantity must be > 0"),
  unitRate: z.coerce.number().positive("Rate must be > 0"),
  paidAmount: z.coerce.number().min(0),
  paymentMethod: z.string().min(1, "Select payment method"),
});

export default function DirectCustomerSalesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [invoiceBill, setInvoiceBill] = useState(null);
  const [receiptBill, setReceiptBill] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => salesService.getDirectSales(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });
  const customersQuery = useApiQuery(() =>
    salesService.getCustomers({ customerType: "DIRECT", pageSize: 200 })
  );

  const rows = Array.isArray(data) ? data : data?.items || [];
  const customers = Array.isArray(customersQuery.data)
    ? customersQuery.data
    : customersQuery.data?.items || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(directSchema),
    defaultValues: {
      customerId: "",
      billDate: toInputDate(new Date()),
      eggCategory: "SINGLE_YOLK",
      quantity: "",
      unitRate: "",
      paidAmount: 0,
      paymentMethod: "CASH",
    },
  });

  const handleCreate = async (values) => {
    try {
      await salesService.createDirectSale(values);
      toast.success("Direct customer bill generated.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to generate direct customer bill.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Direct Customer Sales"
        subtitle="Billing, receipts, and outstanding tracking for direct counter and wholesale buyers (kept separate from Mandal sales)."
        actions={
          <button
            type="button"
            onClick={() => {
              reset({
                customerId: "",
                billDate: toInputDate(new Date()),
                eggCategory: "SINGLE_YOLK",
                quantity: "",
                unitRate: "",
                paidAmount: 0,
                paymentMethod: "CASH",
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Direct Sale
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search bill # or direct customer..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "billNumber", label: "Bill #", render: (r) => r.billNumber || r.id },
          { key: "billDate", label: "Date", render: (r) => formatDate(r.billDate) },
          { key: "customerName", label: "Customer" },
          { key: "eggCategory", label: "Egg Details" },
          { key: "quantity", label: "Quantity", align: "right", render: (r) => formatNumber(r.quantity) },
          { key: "unitRate", label: "Rate", align: "right", render: (r) => formatCurrency(r.unitRate) },
          { key: "totalAmount", label: "Total", align: "right", render: (r) => formatCurrency(r.totalAmount) },
          { key: "pendingAmount", label: "Outstanding", align: "right", render: (r) => formatCurrency(r.pendingAmount) },
          { key: "paymentStatus", label: "Status", render: (r) => <StatusBadge status={r.paymentStatus || "PENDING"} /> },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (r) => (
              <div className="inline-flex items-center gap-1.5">
                {Number(r.pendingAmount) > 0 && (
                  <button
                    type="button"
                    onClick={() => setReceiptBill(r)}
                    className="rounded-md border border-[#bbf7d0] bg-[#ecfdf3] p-1.5 text-[#14532d] cursor-pointer"
                    title="Record Receipt"
                  >
                    <IndianRupee className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInvoiceBill({ ...r, salesChannel: "Direct Customer Sale" })}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                  title="Print Invoice"
                >
                  <Printer className="h-3.5 w-3.5" />
                </button>
              </div>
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
        title="New Direct Customer Sale"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="direct-sale-form" disabled={isSubmitting} className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Generate Bill
            </button>
          </>
        }
      >
        <form id="direct-sale-form" onSubmit={handleSubmit(handleCreate)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            label="Direct Customer"
            name="customerId"
            required
            register={register}
            error={errors.customerId}
            options={customers.map((c) => ({ value: String(c.id), label: c.name }))}
          />
          <DatePicker label="Bill Date" name="billDate" required register={register} />
          <FormSelect label="Egg Category" name="eggCategory" required register={register} options={EGG_CATEGORIES} />
          <FormSelect label="Payment Method" name="paymentMethod" required register={register} options={PAYMENT_METHODS} />
          <FormInput label="Quantity (Eggs)" name="quantity" type="number" required register={register} error={errors.quantity} />
          <FormInput label="Rate (₹)" name="unitRate" type="number" step="0.01" required register={register} error={errors.unitRate} />
          <FormInput label="Paid Amount (₹)" name="paidAmount" type="number" step="0.01" register={register} className="sm:col-span-2" />
        </form>
      </FormModal>

      <FormModal open={Boolean(invoiceBill)} onClose={() => setInvoiceBill(null)} title="Direct Sales Invoice" size="lg">
        <InvoicePreview invoice={invoiceBill} />
      </FormModal>

      <ReceiptModal open={Boolean(receiptBill)} bill={receiptBill} onClose={() => setReceiptBill(null)} onSuccess={refetch} />
    </div>
  );
}

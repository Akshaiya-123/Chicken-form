"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { IndianRupee, Plus, Printer } from "lucide-react";
import { salesService } from "@/services/sales.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { usePermissions } from "@/hooks/usePermissions";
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

const saleSchema = z.object({
  billDate: z.string().min(1, "Date is required"),
  customerId: z.string().min(1, "Customer is required"),
  eggCategory: z.string().min(1, "Category is required"),
  quantity: z.coerce.number().int().positive("Quantity must be > 0"),
  trayCount: z.coerce.number().min(0),
  unitRate: z.coerce.number().positive("Unit rate must be > 0"),
  discountAmount: z.coerce.number().min(0).default(0),
  paidAmount: z.coerce.number().min(0).default(0),
  paymentMethod: z.string().min(1, "Select payment method"),
});

export default function SalesAndReceiptsPage() {
  const { hasPermission } = usePermissions();
  const canDiscount = hasPermission("farm.sales.discount");

  const [createOpen, setCreateOpen] = useState(false);
  const [invoiceBill, setInvoiceBill] = useState(null);
  const [receiptBill, setReceiptBill] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => salesService.getSales(p), {
      page: 1,
      pageSize: 10,
      search: "",
      paymentStatus: "",
    });

  const customersQuery = useApiQuery(() =>
    salesService.getCustomers({ pageSize: 200 })
  );

  const rows = Array.isArray(data) ? data : data?.items || [];
  const customers = Array.isArray(customersQuery.data)
    ? customersQuery.data
    : customersQuery.data?.items || [];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      billDate: toInputDate(new Date()),
      customerId: "",
      eggCategory: "SINGLE_YOLK",
      quantity: "",
      trayCount: 0,
      unitRate: "",
      discountAmount: 0,
      paidAmount: 0,
      paymentMethod: "CASH",
    },
  });

  const qty = Number(watch("quantity") || 0);
  const rate = Number(watch("unitRate") || 0);
  const disc = Number(watch("discountAmount") || 0);
  const paid = Number(watch("paidAmount") || 0);
  const estTotal = Math.max(0, qty * rate - (canDiscount ? disc : 0));
  const estPending = Math.max(0, estTotal - paid);

  const onCreateSale = async (values) => {
    try {
      const payload = {
        ...values,
        discountAmount: canDiscount ? Number(values.discountAmount || 0) : 0,
      };
      await salesService.createSale(payload);
      toast.success("Sales bill created.");
      setCreateOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to create sales bill.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales & Receipts"
        subtitle="Manage egg sales bills, credit balances, payment receipts, and printable invoices."
        actions={
          <button
            type="button"
            onClick={() => {
              reset({
                billDate: toInputDate(new Date()),
                customerId: "",
                eggCategory: "SINGLE_YOLK",
                quantity: "",
                trayCount: 0,
                unitRate: "",
                discountAmount: 0,
                paidAmount: 0,
                paymentMethod: "CASH",
              });
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Sales Bill
          </button>
        }
      />

      <FilterPanel
        onReset={() =>
          setParams({ page: 1, search: "", paymentStatus: "" })
        }
      >
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search bill # or customer..."
        />
        <div className="w-44">
          <FormSelect
            name="paymentStatus"
            value={params.paymentStatus}
            onChange={(e) => setParams({ paymentStatus: e.target.value, page: 1 })}
            placeholder="All Payment Status"
            options={[
              { value: "PAID", label: "Paid" },
              { value: "PARTIAL", label: "Partial" },
              { value: "UNPAID", label: "Unpaid / Credit" },
            ]}
          />
        </div>
      </FilterPanel>

      <DataTable
        columns={[
          { key: "billNumber", label: "Bill #", render: (r) => r.billNumber || r.id },
          { key: "billDate", label: "Date", render: (r) => formatDate(r.billDate || r.saleDate) },
          { key: "customerName", label: "Customer" },
          { key: "eggCategory", label: "Category" },
          { key: "quantity", label: "Eggs (Trays)", align: "right", render: (r) => `${formatNumber(r.quantity)} (${formatNumber(r.trayCount)}T)` },
          { key: "totalAmount", label: "Total", align: "right", render: (r) => formatCurrency(r.totalAmount) },
          { key: "paidAmount", label: "Paid", align: "right", render: (r) => formatCurrency(r.paidAmount) },
          {
            key: "pendingAmount",
            label: "Pending",
            align: "right",
            render: (r) => (
              <span className={Number(r.pendingAmount) > 0 ? "font-semibold text-amber-700" : "text-emerald-700"}>
                {formatCurrency(r.pendingAmount)}
              </span>
            ),
          },
          { key: "paymentStatus", label: "Status", render: (r) => <StatusBadge status={r.paymentStatus || r.status || "PENDING"} /> },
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
                    className="rounded-md border border-[#bbf7d0] bg-[#ecfdf3] p-1.5 text-[#14532d] hover:bg-[#dcfce7] cursor-pointer"
                    title="Record Receipt"
                  >
                    <IndianRupee className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInvoiceBill(r)}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
                  title="View & Print Invoice"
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

      {/* Create Sales Bill Modal */}
      <FormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Sales Bill"
        subtitle="Final bill amounts and stock deductions are verified authoritatively by the backend."
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="create-sale-form" disabled={isSubmitting} className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              {isSubmitting ? "Creating..." : "Generate Sales Bill"}
            </button>
          </>
        }
      >
        <form id="create-sale-form" onSubmit={handleSubmit(onCreateSale)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DatePicker label="Bill Date" name="billDate" required register={register} error={errors.billDate} />
          <FormSelect
            label="Customer"
            name="customerId"
            required
            register={register}
            error={errors.customerId}
            options={customers.map((c) => ({ value: String(c.id), label: `${c.name} (${c.customerType || "Direct"})` }))}
          />
          <FormSelect
            label="Egg Category"
            name="eggCategory"
            required
            register={register}
            error={errors.eggCategory}
            options={EGG_CATEGORIES}
          />
          <FormSelect
            label="Payment Method"
            name="paymentMethod"
            required
            register={register}
            error={errors.paymentMethod}
            options={PAYMENT_METHODS}
          />
          <FormInput label="Quantity (Eggs)" name="quantity" type="number" required register={register} error={errors.quantity} />
          <FormInput label="Tray Count" name="trayCount" type="number" step="0.5" register={register} />
          <FormInput label="Unit Rate (₹)" name="unitRate" type="number" step="0.01" required register={register} error={errors.unitRate} />
          {canDiscount && (
            <FormInput label="Authorized Discount (₹)" name="discountAmount" type="number" step="0.01" register={register} />
          )}
          <FormInput label="Paid Amount Now (₹)" name="paidAmount" type="number" step="0.01" register={register} />

          <div className="sm:col-span-2 rounded-xl border border-[#d4ddd3] bg-[#f8faf7] p-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <span>
              Estimated Net Bill: <strong className="text-[#1c2420]">{formatCurrency(estTotal)}</strong>
            </span>
            <span>
              Pending Credit Balance: <strong className="text-amber-700">{formatCurrency(estPending)}</strong>
            </span>
          </div>
        </form>
      </FormModal>

      {/* Printable Invoice Modal */}
      <FormModal
        open={Boolean(invoiceBill)}
        onClose={() => setInvoiceBill(null)}
        title="Sales Bill & Printable Invoice"
        size="lg"
      >
        <InvoicePreview invoice={invoiceBill} />
      </FormModal>

      <ReceiptModal
        open={Boolean(receiptBill)}
        bill={receiptBill}
        onClose={() => setReceiptBill(null)}
        onSuccess={refetch}
      />
    </div>
  );
}

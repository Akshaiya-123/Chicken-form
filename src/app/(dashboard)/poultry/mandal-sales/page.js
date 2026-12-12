"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { IndianRupee, Plus, Printer, RotateCcw } from "lucide-react";
import { salesService } from "@/services/sales.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { EGG_CATEGORIES, PAYMENT_METHODS } from "@/constants/statuses";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { InvoicePreview } from "@/components/common/InvoicePreview";
import { ReceiptModal } from "@/features/sales/ReceiptModal";
import { formatCurrency, formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const mandalSaleSchema = z.object({
  mandalId: z.string().min(1, "Select Mandal"),
  customerId: z.string().min(1, "Select Customer"),
  billDate: z.string().min(1, "Date is required"),
  eggCategory: z.string().min(1, "Category is required"),
  quantity: z.coerce.number().int().positive("Quantity must be > 0"),
  unitRate: z.coerce.number().positive("Rate must be > 0"),
  paidAmount: z.coerce.number().min(0),
  paymentMethod: z.string().min(1, "Payment method required"),
  remarks: z.string().optional(),
});

const returnSchema = z.object({
  mandalSaleId: z.string().min(1, "Select Mandal bill"),
  returnDate: z.string().min(1, "Return date required"),
  returnedQuantity: z.coerce.number().int().positive("Returned qty must be > 0"),
  reason: z.string().min(2, "Reason required"),
});

export default function MandalSalesPage() {
  const [activeTab, setActiveTab] = useState("sales"); // 'sales' | 'returns'
  const [modalMode, setModalMode] = useState(null); // 'sale' | 'return'
  const [invoiceBill, setInvoiceBill] = useState(null);
  const [receiptBill, setReceiptBill] = useState(null);

  const salesQuery = useApiQuery((p) => salesService.getMandalSales(p), {
    page: 1,
    pageSize: 10,
    mandalId: "",
  });
  const returnsQuery = useApiQuery((p) => salesService.getMandalReturns(p), {
    page: 1,
    pageSize: 10,
  });
  const mandalsQuery = useApiQuery(() => salesService.getMandals({ pageSize: 100 }));
  const customersQuery = useApiQuery(() => salesService.getCustomers({ pageSize: 200 }));

  const salesRows = Array.isArray(salesQuery.data)
    ? salesQuery.data
    : salesQuery.data?.items || [];
  const returnsRows = Array.isArray(returnsQuery.data)
    ? returnsQuery.data
    : returnsQuery.data?.items || [];
  const mandals = Array.isArray(mandalsQuery.data)
    ? mandalsQuery.data
    : mandalsQuery.data?.items || [];
  const allCustomers = Array.isArray(customersQuery.data)
    ? customersQuery.data
    : customersQuery.data?.items || [];

  const saleForm = useForm({
    resolver: zodResolver(mandalSaleSchema),
    defaultValues: {
      mandalId: "",
      customerId: "",
      billDate: toInputDate(new Date()),
      eggCategory: "SINGLE_YOLK",
      quantity: "",
      unitRate: "",
      paidAmount: 0,
      paymentMethod: "CASH",
      remarks: "",
    },
  });

  const returnForm = useForm({
    resolver: zodResolver(returnSchema),
    defaultValues: {
      mandalSaleId: "",
      returnDate: toInputDate(new Date()),
      returnedQuantity: "",
      reason: "",
    },
  });

  const selectedMandalId = saleForm.watch("mandalId");
  const mandalCustomers = useMemo(() => {
    if (!selectedMandalId) return allCustomers;
    const mandal = mandals.find((m) => String(m.id) === String(selectedMandalId));
    if (Array.isArray(mandal?.customers) && mandal.customers.length > 0) {
      return mandal.customers;
    }
    return allCustomers.filter(
      (c) => !c.mandalId || String(c.mandalId) === String(selectedMandalId)
    );
  }, [selectedMandalId, mandals, allCustomers]);

  const handleCreateMandalSale = async (values) => {
    try {
      await salesService.createMandalSale(values);
      toast.success("Mandal sale bill created.");
      setModalMode(null);
      salesQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to create Mandal sale.");
    }
  };

  const handleCreateReturn = async (values) => {
    try {
      await salesService.submitMandalReturn(values);
      toast.success(
        "Returned eggs logged. Stock will update only after backend verification & approval."
      );
      setModalMode(null);
      returnsQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to log returned eggs.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mandal Sales & Returns"
        subtitle="Dedicated billing interface for Mandal route sales. Separate from Direct Customer sales."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                returnForm.reset({
                  mandalSaleId: "",
                  returnDate: toInputDate(new Date()),
                  returnedQuantity: "",
                  reason: "",
                });
                setModalMode("return");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1c2420] hover:bg-[#f5f7f4] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-amber-700" />
              Log Returned Eggs
            </button>
            <button
              type="button"
              onClick={() => {
                saleForm.reset({
                  mandalId: "",
                  customerId: "",
                  billDate: toInputDate(new Date()),
                  eggCategory: "SINGLE_YOLK",
                  quantity: "",
                  unitRate: "",
                  paidAmount: 0,
                  paymentMethod: "CASH",
                  remarks: "",
                });
                setModalMode("sale");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Mandal Sale
            </button>
          </div>
        }
      />

      <div className="flex gap-2 border-b border-[#e2e8e1]">
        <button
          type="button"
          onClick={() => setActiveTab("sales")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "sales"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Mandal Sales History
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("returns")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "returns"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Returned Eggs &amp; Verification Status
        </button>
      </div>

      {activeTab === "sales" ? (
        <>
          <FilterPanel onReset={() => salesQuery.setParams({ page: 1, mandalId: "" })}>
            <div className="w-52">
              <FormSelect
                name="mandalFilter"
                value={salesQuery.params.mandalId}
                onChange={(e) =>
                  salesQuery.setParams({ mandalId: e.target.value, page: 1 })
                }
                placeholder="All Mandals"
                options={mandals.map((m) => ({ value: String(m.id), label: m.name }))}
              />
            </div>
          </FilterPanel>

          <DataTable
            columns={[
              { key: "billNumber", label: "Bill #", render: (r) => r.billNumber || r.id },
              { key: "billDate", label: "Date", render: (r) => formatDate(r.billDate) },
              { key: "mandalName", label: "Mandal" },
              { key: "customerName", label: "Customer" },
              { key: "quantity", label: "Qty", align: "right", render: (r) => formatNumber(r.quantity) },
              { key: "unitRate", label: "Rate", align: "right", render: (r) => formatCurrency(r.unitRate) },
              { key: "totalAmount", label: "Total", align: "right", render: (r) => formatCurrency(r.totalAmount) },
              { key: "pendingAmount", label: "Pending", align: "right", render: (r) => formatCurrency(r.pendingAmount) },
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
                        title="Record Payment"
                      >
                        <IndianRupee className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setInvoiceBill({ ...r, salesChannel: "Mandal Sale" })}
                      className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                      title="Print Bill"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ),
              },
            ]}
            data={salesRows}
            isLoading={salesQuery.isLoading}
            error={salesQuery.error}
            onRetry={salesQuery.refetch}
            pagination={
              salesQuery.meta || {
                page: salesQuery.params.page,
                pageSize: salesQuery.params.pageSize,
                total: salesRows.length,
              }
            }
            onPageChange={(page) => salesQuery.setParams({ page })}
          />
        </>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
            Returned eggs only appear in available egg stock after backend verification and approval.
          </div>
          <DataTable
            columns={[
              { key: "returnDate", label: "Return Date", render: (r) => formatDate(r.returnDate) },
              { key: "billNumber", label: "Bill #" },
              { key: "mandalName", label: "Mandal" },
              { key: "customerName", label: "Customer" },
              { key: "returnedQuantity", label: "Returned Qty", align: "right", render: (r) => formatNumber(r.returnedQuantity) },
              { key: "reason", label: "Reason" },
              { key: "verificationStatus", label: "Verification", render: (r) => <StatusBadge status={r.verificationStatus || r.status || "PENDING_VERIFICATION"} /> },
            ]}
            data={returnsRows}
            isLoading={returnsQuery.isLoading}
            error={returnsQuery.error}
            onRetry={returnsQuery.refetch}
            emptyTitle="No Mandal egg returns"
            emptyDescription="Submitted Mandal egg returns and their verification statuses will appear here."
          />
        </div>
      )}

      {/* New Mandal Sale Modal */}
      <FormModal
        open={modalMode === "sale"}
        onClose={() => setModalMode(null)}
        title="New Mandal Sale Bill"
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="mandal-sale-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Mandal Bill
            </button>
          </>
        }
      >
        <form id="mandal-sale-form" onSubmit={saleForm.handleSubmit(handleCreateMandalSale)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            label="Mandal"
            name="mandalId"
            required
            register={saleForm.register}
            error={saleForm.formState.errors.mandalId}
            options={mandals.map((m) => ({ value: String(m.id), label: m.name }))}
          />
          <FormSelect
            label="Customer"
            name="customerId"
            required
            register={saleForm.register}
            error={saleForm.formState.errors.customerId}
            options={mandalCustomers.map((c) => ({ value: String(c.id), label: c.name }))}
          />
          <DatePicker label="Bill Date" name="billDate" required register={saleForm.register} />
          <FormSelect label="Egg Category" name="eggCategory" required register={saleForm.register} options={EGG_CATEGORIES} />
          <FormInput label="Quantity (Eggs)" name="quantity" type="number" required register={saleForm.register} error={saleForm.formState.errors.quantity} />
          <FormInput label="Sales Rate (₹)" name="unitRate" type="number" step="0.01" required register={saleForm.register} error={saleForm.formState.errors.unitRate} />
          <FormInput label="Paid Amount (₹)" name="paidAmount" type="number" step="0.01" register={saleForm.register} />
          <FormSelect label="Payment Method" name="paymentMethod" required register={saleForm.register} options={PAYMENT_METHODS} />
          <FormTextarea label="Billing Remarks" name="remarks" register={saleForm.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      {/* Returned Eggs Modal */}
      <FormModal
        open={modalMode === "return"}
        onClose={() => setModalMode(null)}
        title="Log Returned Eggs (Mandal)"
        subtitle="Requires verification before returned eggs re-enter available stock."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="mandal-return-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Submit Return
            </button>
          </>
        }
      >
        <form id="mandal-return-form" onSubmit={returnForm.handleSubmit(handleCreateReturn)} className="space-y-4">
          <FormSelect
            label="Mandal Sale Bill"
            name="mandalSaleId"
            required
            register={returnForm.register}
            error={returnForm.formState.errors.mandalSaleId}
            options={salesRows.map((s) => ({
              value: String(s.id),
              label: `#${s.billNumber || s.id} – ${s.customerName}`,
            }))}
          />
          <DatePicker label="Return Date" name="returnDate" required register={returnForm.register} />
          <FormInput label="Returned Quantity (Eggs)" name="returnedQuantity" type="number" required register={returnForm.register} error={returnForm.formState.errors.returnedQuantity} />
          <FormTextarea label="Return Reason" name="reason" required register={returnForm.register} error={returnForm.formState.errors.reason} />
        </form>
      </FormModal>

      <FormModal open={Boolean(invoiceBill)} onClose={() => setInvoiceBill(null)} title="Mandal Sales Invoice" size="lg">
        <InvoicePreview invoice={invoiceBill} />
      </FormModal>

      <ReceiptModal open={Boolean(receiptBill)} bill={receiptBill} onClose={() => setReceiptBill(null)} onSuccess={salesQuery.refetch} />
    </div>
  );
}

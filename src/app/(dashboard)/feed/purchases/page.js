"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Eye, Plus } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatCurrency, formatDate, formatWeight, toInputDate } from "@/utils/formatters";

const purchaseSchema = z.object({
  purchaseDate: z.string().min(1, "Date required"),
  supplierId: z.string().min(1, "Select supplier"),
  rawMaterialId: z.string().min(1, "Select raw material"),
  quantity: z.coerce.number().positive("Quantity must be > 0"),
  rate: z.coerce.number().positive("Rate must be > 0"),
  truckNumber: z.string().min(2, "Truck number required"),
  grossWeight: z.coerce.number().min(0).optional(),
  bagDeduction: z.coerce.number().min(0).optional(),
});

export default function PurchaseManagementPage() {
  const [modalMode, setModalMode] = useState(null); // 'create' | 'details'
  const [selectedPO, setSelectedPO] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getPurchases(p), {
      page: 1,
      pageSize: 10,
      search: "",
      status: "",
    });
  const suppliersQuery = useApiQuery(() => feedService.getSuppliers({ pageSize: 200 }));
  const materialsQuery = useApiQuery(() => feedService.getRawMaterials({ pageSize: 200 }));

  const rows = Array.isArray(data) ? data : data?.items || [];
  const suppliers = Array.isArray(suppliersQuery.data)
    ? suppliersQuery.data
    : suppliersQuery.data?.items || [];
  const materials = Array.isArray(materialsQuery.data)
    ? materialsQuery.data
    : materialsQuery.data?.items || [];

  const form = useForm({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      purchaseDate: toInputDate(new Date()),
      supplierId: "",
      rawMaterialId: "",
      quantity: "",
      rate: "",
      truckNumber: "",
      grossWeight: 0,
      bagDeduction: 0,
    },
  });

  const qty = Number(form.watch("quantity") || 0);
  const rate = Number(form.watch("rate") || 0);

  const handleCreate = async (values) => {
    try {
      await feedService.createPurchase(values);
      toast.success("Purchase logged. Proceed to Weighment & Quality inspection.");
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to create purchase.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Purchase Management"
        subtitle="Create raw material purchases with truck & weighment references. Final bills require weighment and quality approval."
        actions={
          <button
            type="button"
            onClick={() => {
              form.reset({
                purchaseDate: toInputDate(new Date()),
                supplierId: "",
                rawMaterialId: "",
                quantity: "",
                rate: "",
                truckNumber: "",
                grossWeight: 0,
                bagDeduction: 0,
              });
              setModalMode("create");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Purchase
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "", status: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search PO #, truck # or supplier..."
        />
        <div className="w-48">
          <FormSelect
            name="statusFilter"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value, page: 1 })}
            placeholder="All Purchase Statuses"
            options={[
              { value: "PENDING", label: "Received / Pending Weighment" },
              { value: "WEIGHED", label: "Weighed (Pending QC)" },
              { value: "APPROVED", label: "Approved" },
              { value: "REJECTED", label: "Rejected" },
            ]}
          />
        </div>
      </FilterPanel>

      <DataTable
        columns={[
          { key: "purchaseNumber", label: "Purchase #", render: (r) => r.purchaseNumber || r.id },
          { key: "purchaseDate", label: "Date", render: (r) => formatDate(r.purchaseDate) },
          { key: "supplierName", label: "Supplier" },
          { key: "materialName", label: "Raw Material" },
          { key: "truckNumber", label: "Truck #" },
          { key: "quantity", label: "Qty", align: "right", render: (r) => formatWeight(r.quantity, "kg") },
          { key: "rate", label: "Rate", align: "right", render: (r) => formatCurrency(r.rate) },
          { key: "amount", label: "Amount", align: "right", render: (r) => formatCurrency(r.amount ?? r.totalAmount) },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "PENDING"} /> },
          {
            key: "actions",
            label: "Details",
            align: "right",
            render: (r) => (
              <button
                type="button"
                onClick={() => {
                  setSelectedPO(r);
                  setModalMode("details");
                }}
                className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                title="Purchase Bill Details"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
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
        open={modalMode === "create"}
        onClose={() => setModalMode(null)}
        title="New Raw Material Purchase"
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="purchase-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Create Purchase
            </button>
          </>
        }
      >
        <form id="purchase-form" onSubmit={form.handleSubmit(handleCreate)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DatePicker label="Purchase Date" name="purchaseDate" required register={form.register} />
          <FormSelect
            label="Supplier"
            name="supplierId"
            required
            register={form.register}
            error={form.formState.errors.supplierId}
            options={suppliers.map((s) => ({ value: String(s.id), label: s.name }))}
          />
          <FormSelect
            label="Raw Material"
            name="rawMaterialId"
            required
            register={form.register}
            error={form.formState.errors.rawMaterialId}
            options={materials.map((m) => ({ value: String(m.id), label: `${m.name} (${m.unit || "kg"})` }))}
          />
          <FormInput label="Truck Number" name="truckNumber" required register={form.register} error={form.formState.errors.truckNumber} />
          <FormInput label="Quantity (kg)" name="quantity" type="number" step="0.01" required register={form.register} error={form.formState.errors.quantity} />
          <FormInput label="Rate per Unit (₹)" name="rate" type="number" step="0.01" required register={form.register} error={form.formState.errors.rate} />
          <FormInput label="Initial Gross Weight (kg)" name="grossWeight" type="number" step="0.01" register={form.register} />
          <FormInput label="Bag Deduction (kg)" name="bagDeduction" type="number" step="0.01" register={form.register} />
          <div className="sm:col-span-2 rounded-lg border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-2.5 flex justify-between text-xs">
            <span className="text-[#14532d] font-medium">Estimated Purchase Value</span>
            <strong className="text-[#14532d]">{formatCurrency(qty * rate)}</strong>
          </div>
        </form>
      </FormModal>

      <FormModal
        open={modalMode === "details"}
        onClose={() => setModalMode(null)}
        title={`Purchase Bill Details – ${selectedPO?.purchaseNumber || selectedPO?.id || ""}`}
      >
        {selectedPO && (
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Supplier</p>
              <p className="font-semibold mt-0.5">{selectedPO.supplierName}</p>
            </div>
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Raw Material</p>
              <p className="font-semibold mt-0.5">{selectedPO.materialName}</p>
            </div>
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Truck / Net Weight</p>
              <p className="font-semibold mt-0.5">
                {selectedPO.truckNumber} ({formatWeight(selectedPO.netWeight ?? selectedPO.quantity)})
              </p>
            </div>
            <div className="rounded-lg bg-[#f8faf7] p-3">
              <p className="text-[#64746b]">Status</p>
              <div className="mt-1"><StatusBadge status={selectedPO.status || "PENDING"} /></div>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

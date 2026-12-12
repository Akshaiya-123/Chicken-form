"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Eye, Pencil, Plus } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { formatCurrency, formatDate } from "@/utils/formatters";

const supplierSchema = z.object({
  name: z.string().min(2, "Supplier name required"),
  contactNumber: z.string().min(8, "Contact number required"),
  gstNumber: z.string().optional(),
  address: z.string().optional(),
});

export default function SupplierManagementPage() {
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getSuppliers(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];
  const form = useForm({ resolver: zodResolver(supplierSchema) });

  const handleSave = async (values) => {
    try {
      if (modalMode === "edit" && selected) {
        await feedService.updateSupplier(selected.id, values);
        toast.success("Supplier updated.");
      } else {
        await feedService.createSupplier(values);
        toast.success("Supplier added.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save supplier.");
    }
  };

  const openDetails = async (sup) => {
    setSelected(sup);
    setDetails(sup);
    setModalMode("details");
    try {
      const res = await feedService.getSupplierById(sup.id);
      if (res?.data) setDetails(res.data);
    } catch {
      // keep row summary
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Supplier Management"
        subtitle="Manage raw material & medicine suppliers, GST details, purchase history, payment history, and outstanding balances."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              form.reset({ name: "", contactNumber: "", gstNumber: "", address: "" });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Supplier
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search supplier name, phone, or GSTIN..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "name", label: "Supplier Name" },
          { key: "contactNumber", label: "Contact" },
          { key: "gstNumber", label: "GSTIN", render: (r) => r.gstNumber || "—" },
          { key: "address", label: "Address", render: (r) => r.address || "—" },
          {
            key: "outstandingBalance",
            label: "Outstanding Balance",
            align: "right",
            render: (r) => (
              <span className={Number(r.outstandingBalance) > 0 ? "font-semibold text-amber-700" : ""}>
                {formatCurrency(r.outstandingBalance ?? 0)}
              </span>
            ),
          },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (r) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openDetails(r)}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                  title="Purchase & Payment History"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(r);
                    form.reset({
                      name: r.name || "",
                      contactNumber: r.contactNumber || "",
                      gstNumber: r.gstNumber || "",
                      address: r.address || "",
                    });
                    setModalMode("edit");
                  }}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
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
        open={modalMode === "add" || modalMode === "edit"}
        onClose={() => setModalMode(null)}
        title={modalMode === "edit" ? "Edit Supplier" : "Add Supplier"}
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="supplier-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Supplier
            </button>
          </>
        }
      >
        <form id="supplier-form" onSubmit={form.handleSubmit(handleSave)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Supplier Name" name="name" required register={form.register} error={form.formState.errors.name} />
          <FormInput label="Contact Number" name="contactNumber" required register={form.register} error={form.formState.errors.contactNumber} />
          <FormInput label="GST Details" name="gstNumber" register={form.register} className="sm:col-span-2" />
          <FormTextarea label="Address" name="address" register={form.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      <FormModal
        open={modalMode === "details"}
        onClose={() => setModalMode(null)}
        title={`Supplier Ledger – ${details?.name || ""}`}
        size="lg"
      >
        {details && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#f8faf7] p-4">
              <div>
                <p className="text-[#64746b]">Contact</p>
                <p className="font-semibold">{details.contactNumber}</p>
              </div>
              <div>
                <p className="text-[#64746b]">GSTIN</p>
                <p className="font-semibold">{details.gstNumber || "—"}</p>
              </div>
              <div>
                <p className="text-[#64746b]">Outstanding Balance</p>
                <p className="font-bold text-amber-700">
                  {formatCurrency(details.outstandingBalance ?? 0)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold uppercase text-[#5c6b61] mb-2">Purchase History</h4>
              <DataTable
                columns={[
                  { key: "purchaseNumber", label: "PO #" },
                  { key: "purchaseDate", label: "Date", render: (r) => formatDate(r.purchaseDate) },
                  { key: "materialName", label: "Material" },
                  { key: "totalAmount", label: "Amount", align: "right", render: (r) => formatCurrency(r.totalAmount) },
                ]}
                data={details.purchaseHistory || []}
                emptyTitle="No purchases yet"
              />
            </div>

            <div>
              <h4 className="font-semibold uppercase text-[#5c6b61] mb-2">Payment History</h4>
              <DataTable
                columns={[
                  { key: "paymentDate", label: "Date", render: (r) => formatDate(r.paymentDate) },
                  { key: "paymentMethod", label: "Method" },
                  { key: "referenceNumber", label: "Reference" },
                  { key: "paidAmount", label: "Paid", align: "right", render: (r) => formatCurrency(r.paidAmount) },
                ]}
                data={details.paymentHistory || []}
                emptyTitle="No payments recorded"
              />
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

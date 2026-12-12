"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Eye, Pencil, Plus } from "lucide-react";
import { salesService } from "@/services/sales.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { CUSTOMER_TYPES } from "@/constants/statuses";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { formatCurrency, formatDate } from "@/utils/formatters";

const customerSchema = z.object({
  name: z.string().min(2, "Customer name required"),
  contactNumber: z.string().min(8, "Valid contact number required"),
  customerType: z.string().min(1, "Select customer type"),
  gstNumber: z.string().optional(),
  address: z.string().optional(),
});

export default function CustomerManagementPage() {
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => salesService.getCustomers(p), {
      page: 1,
      pageSize: 10,
      search: "",
      customerType: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];
  const form = useForm({ resolver: zodResolver(customerSchema) });

  const handleSave = async (values) => {
    try {
      if (modalMode === "edit" && selected) {
        await salesService.updateCustomer(selected.id, values);
        toast.success("Customer updated.");
      } else {
        await salesService.createCustomer(values);
        toast.success("Customer added.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save customer.");
    }
  };

  const openDetails = async (cust) => {
    setSelected(cust);
    setDetails(cust);
    setModalMode("details");
    try {
      const res = await salesService.getCustomerById(cust.id);
      if (res?.data) setDetails(res.data);
    } catch {
      // keep summary
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Management"
        subtitle="Manage Mandal and Direct customers, GST details, sales history, and outstanding balances."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              form.reset({
                name: "",
                contactNumber: "",
                customerType: "DIRECT",
                gstNumber: "",
                address: "",
              });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "", customerType: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search customer name or phone..."
        />
        <div className="w-48">
          <FormSelect
            name="typeFilter"
            value={params.customerType}
            onChange={(e) => setParams({ customerType: e.target.value, page: 1 })}
            placeholder="All Customer Types"
            options={CUSTOMER_TYPES}
          />
        </div>
      </FilterPanel>

      <DataTable
        columns={[
          { key: "name", label: "Customer Name" },
          { key: "contactNumber", label: "Contact" },
          { key: "customerType", label: "Type" },
          { key: "gstNumber", label: "GSTIN", render: (r) => r.gstNumber || "—" },
          {
            key: "outstandingAmount",
            label: "Outstanding",
            align: "right",
            render: (r) => (
              <span className={Number(r.outstandingAmount) > 0 ? "font-semibold text-amber-700" : ""}>
                {formatCurrency(r.outstandingAmount ?? 0)}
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
                  title="Sales History"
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
                      customerType: r.customerType || "DIRECT",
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
        title={modalMode === "edit" ? "Edit Customer" : "Add Customer"}
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="customer-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Customer
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={form.handleSubmit(handleSave)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Customer Name" name="name" required register={form.register} error={form.formState.errors.name} />
          <FormInput label="Contact Number" name="contactNumber" required register={form.register} error={form.formState.errors.contactNumber} />
          <FormSelect label="Customer Type" name="customerType" required register={form.register} options={CUSTOMER_TYPES} />
          <FormInput label="GST Details" name="gstNumber" placeholder="Optional GSTIN" register={form.register} />
          <FormTextarea label="Address" name="address" register={form.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      <FormModal
        open={modalMode === "details"}
        onClose={() => setModalMode(null)}
        title={`Customer Profile – ${details?.name || ""}`}
        size="lg"
      >
        {details && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#f8faf7] p-4">
              <div>
                <p className="text-[#64746b]">Contact</p>
                <p className="font-semibold mt-0.5">{details.contactNumber}</p>
              </div>
              <div>
                <p className="text-[#64746b]">Type</p>
                <p className="font-semibold mt-0.5">{details.customerType}</p>
              </div>
              <div>
                <p className="text-[#64746b]">GSTIN</p>
                <p className="font-semibold mt-0.5">{details.gstNumber || "—"}</p>
              </div>
              <div>
                <p className="text-[#64746b]">Outstanding</p>
                <p className="font-bold text-amber-700 mt-0.5">
                  {formatCurrency(details.outstandingAmount ?? 0)}
                </p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold uppercase text-[#5c6b61] mb-2">Sales History</h4>
              <DataTable
                columns={[
                  { key: "billNumber", label: "Bill #" },
                  { key: "billDate", label: "Date", render: (r) => formatDate(r.billDate) },
                  { key: "totalAmount", label: "Amount", align: "right", render: (r) => formatCurrency(r.totalAmount) },
                  { key: "pendingAmount", label: "Pending", align: "right", render: (r) => formatCurrency(r.pendingAmount) },
                ]}
                data={details.salesHistory || []}
                emptyTitle="No sales history"
                emptyDescription="Bills created for this customer will appear here."
              />
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Eye, Pencil, Plus, Users } from "lucide-react";
import { salesService } from "@/services/sales.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { formatCurrency, formatNumber } from "@/utils/formatters";

const mandalSchema = z.object({
  name: z.string().min(2, "Mandal name is required"),
  code: z.string().min(1, "Mandal code is required"),
  district: z.string().optional(),
  inchargeName: z.string().optional(),
  notes: z.string().optional(),
});

export default function MandalManagementPage() {
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | 'assign' | 'details'
  const [selectedMandal, setSelectedMandal] = useState(null);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState([]);
  const [savingAssign, setSavingAssign] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => salesService.getMandals(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });
  const customersQuery = useApiQuery(() =>
    salesService.getCustomers({ pageSize: 200 })
  );

  const rows = Array.isArray(data) ? data : data?.items || [];
  const allCustomers = Array.isArray(customersQuery.data)
    ? customersQuery.data
    : customersQuery.data?.items || [];

  const form = useForm({ resolver: zodResolver(mandalSchema) });

  const handleSaveMandal = async (values) => {
    try {
      if (modalMode === "edit" && selectedMandal) {
        await salesService.updateMandal(selectedMandal.id, values);
        toast.success("Mandal updated.");
      } else {
        await salesService.createMandal(values);
        toast.success("Mandal created.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save Mandal.");
    }
  };

  const openAssign = (mandal) => {
    setSelectedMandal(mandal);
    const existingIds = Array.isArray(mandal.customers)
      ? mandal.customers.map((c) => String(c.id))
      : Array.isArray(mandal.customerIds)
      ? mandal.customerIds.map(String)
      : [];
    setSelectedCustomerIds(existingIds);
    setModalMode("assign");
  };

  const toggleCustomer = (id) => {
    const sid = String(id);
    setSelectedCustomerIds((prev) =>
      prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]
    );
  };

  const saveCustomerMapping = async () => {
    setSavingAssign(true);
    try {
      await salesService.assignMandalCustomers(selectedMandal.id, {
        customerIds: selectedCustomerIds,
      });
      toast.success("Customers mapped to Mandal.");
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to assign customers to Mandal.");
    } finally {
      setSavingAssign(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mandal Management"
        subtitle="Manage Mandals, map multiple customers per Mandal, and track Mandal-wise sales summaries."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelectedMandal(null);
              form.reset({ name: "", code: "", district: "", inchargeName: "", notes: "" });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Mandal
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search Mandal name or code..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "code", label: "Code" },
          { key: "name", label: "Mandal Name" },
          { key: "district", label: "District / Zone" },
          {
            key: "customerCount",
            label: "Mapped Customers",
            align: "right",
            render: (r) =>
              formatNumber(r.customerCount ?? r.customers?.length ?? 0),
          },
          {
            key: "totalSales",
            label: "Sales Summary",
            align: "right",
            render: (r) => formatCurrency(r.totalSales ?? 0),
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
                  onClick={() => {
                    setSelectedMandal(r);
                    setModalMode("details");
                  }}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
                  title="Mandal Details"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openAssign(r)}
                  className="rounded-md border border-[#bbf7d0] bg-[#ecfdf3] p-1.5 text-[#14532d] hover:bg-[#dcfce7] cursor-pointer"
                  title="Assign Customers"
                >
                  <Users className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMandal(r);
                    form.reset({
                      name: r.name || "",
                      code: r.code || "",
                      district: r.district || "",
                      inchargeName: r.inchargeName || "",
                      notes: r.notes || "",
                    });
                    setModalMode("edit");
                  }}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] hover:bg-[#f5f7f4] cursor-pointer"
                  title="Edit Mandal"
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

      {/* Create / Edit Mandal */}
      <FormModal
        open={modalMode === "add" || modalMode === "edit"}
        onClose={() => setModalMode(null)}
        title={modalMode === "edit" ? "Edit Mandal" : "Create Mandal"}
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="mandal-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Mandal
            </button>
          </>
        }
      >
        <form id="mandal-form" onSubmit={form.handleSubmit(handleSaveMandal)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Mandal Name" name="name" required register={form.register} error={form.formState.errors.name} />
          <FormInput label="Code" name="code" required register={form.register} error={form.formState.errors.code} />
          <FormInput label="District / Region" name="district" register={form.register} />
          <FormInput label="Route In-charge" name="inchargeName" register={form.register} />
          <FormTextarea label="Notes" name="notes" register={form.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      {/* Multi-Customer Mapping Modal */}
      <FormModal
        open={modalMode === "assign"}
        onClose={() => setModalMode(null)}
        title={`Assign Customers to ${selectedMandal?.name || ""}`}
        subtitle="One Mandal supports multiple mapped customers."
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="button" disabled={savingAssign} onClick={saveCustomerMapping} className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              {savingAssign ? "Saving..." : `Save Mapping (${selectedCustomerIds.length})`}
            </button>
          </>
        }
      >
        <div className="max-h-72 overflow-y-auto divide-y divide-[#eef2ed] rounded-lg border border-[#e2e8e1]">
          {allCustomers.length === 0 ? (
            <p className="p-4 text-xs text-[#64746b]">No customers found.</p>
          ) : (
            allCustomers.map((c) => {
              const checked = selectedCustomerIds.includes(String(c.id));
              return (
                <label
                  key={c.id}
                  className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-[#f8faf7] cursor-pointer"
                >
                  <div>
                    <p className="font-semibold text-[#1c2420]">{c.name}</p>
                    <p className="text-[#5c6b61]">{c.contactNumber || c.address || "—"}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCustomer(c.id)}
                    className="h-4 w-4 accent-[#14532d]"
                  />
                </label>
              );
            })
          )}
        </div>
      </FormModal>

      {/* Details Modal */}
      <FormModal
        open={modalMode === "details"}
        onClose={() => setModalMode(null)}
        title={`Mandal Details – ${selectedMandal?.name || ""}`}
      >
        {selectedMandal && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#f8faf7] p-4">
              <div>
                <p className="text-[#64746b]">Code</p>
                <p className="font-semibold mt-0.5">{selectedMandal.code}</p>
              </div>
              <div>
                <p className="text-[#64746b]">Customers</p>
                <p className="font-semibold mt-0.5">
                  {formatNumber(selectedMandal.customerCount ?? selectedMandal.customers?.length ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-[#64746b]">Total Sales</p>
                <p className="font-bold text-[#14532d] mt-0.5">
                  {formatCurrency(selectedMandal.totalSales ?? 0)}
                </p>
              </div>
            </div>
            {Array.isArray(selectedMandal.customers) && selectedMandal.customers.length > 0 && (
              <div>
                <h4 className="font-semibold uppercase text-[#5c6b61] mb-2">
                  Mapped Customers
                </h4>
                <ul className="divide-y divide-[#eef2ed] rounded-lg border border-[#e2e8e1]">
                  {selectedMandal.customers.map((c) => (
                    <li key={c.id} className="px-3 py-2 flex justify-between">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-[#5c6b61]">{c.contactNumber}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </FormModal>
    </div>
  );
}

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
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { formatCurrency, formatDate, formatNumber } from "@/utils/formatters";

const medicineSchema = z.object({
  name: z.string().min(2, "Medicine name required"),
  category: z.string().min(1, "Category required"),
  quantity: z.coerce.number().min(0),
  unit: z.string().min(1, "Unit required"),
  cost: z.coerce.number().min(0),
});

export default function MedicineMasterPage() {
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getMedicines(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];
  const form = useForm({ resolver: zodResolver(medicineSchema) });

  const handleSave = async (values) => {
    try {
      if (modalMode === "edit" && selected) {
        await feedService.updateMedicine(selected.id, values);
        toast.success("Medicine updated.");
      } else {
        await feedService.createMedicine(values);
        toast.success("Medicine added.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save medicine.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Medicine Master"
        subtitle="Manage poultry medicines, premixes, quantities, unit costs, and stock history."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              form.reset({ name: "", category: "VITAMIN", quantity: 0, unit: "liters", cost: 0 });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search medicine name..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "name", label: "Medicine Name" },
          { key: "category", label: "Category" },
          { key: "quantity", label: "Quantity", align: "right", render: (r) => `${formatNumber(r.quantity)} ${r.unit || ""}` },
          { key: "cost", label: "Unit Cost", align: "right", render: (r) => formatCurrency(r.cost) },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (r) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelected(r);
                    setModalMode("history");
                  }}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                  title="Stock History"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(r);
                    form.reset({
                      name: r.name || "",
                      category: r.category || "VITAMIN",
                      quantity: r.quantity ?? 0,
                      unit: r.unit || "liters",
                      cost: r.cost ?? 0,
                    });
                    setModalMode("edit");
                  }}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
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
        title={modalMode === "edit" ? "Edit Medicine" : "Add Medicine"}
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="medicine-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Medicine
            </button>
          </>
        }
      >
        <form id="medicine-form" onSubmit={form.handleSubmit(handleSave)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Medicine Name" name="name" required register={form.register} error={form.formState.errors.name} />
          <FormSelect
            label="Category"
            name="category"
            required
            register={form.register}
            options={[
              { value: "VITAMIN", label: "Vitamins & Tonics" },
              { value: "ANTIBIOTIC", label: "Antibiotic" },
              { value: "PROBIOTIC", label: "Probiotic / Gut Health" },
              { value: "DISINFECTANT", label: "Biosecurity / Disinfectant" },
            ]}
          />
          <FormInput label="Quantity" name="quantity" type="number" step="0.01" required register={form.register} />
          <FormInput label="Unit" name="unit" required placeholder="liters / kg / bottles" register={form.register} />
          <FormInput label="Cost (₹)" name="cost" type="number" step="0.01" required register={form.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      <FormModal
        open={modalMode === "history"}
        onClose={() => setModalMode(null)}
        title={`Stock History – ${selected?.name || ""}`}
      >
        <DataTable
          columns={[
            { key: "date", label: "Date", render: (r) => formatDate(r.date || r.createdAt) },
            { key: "type", label: "Movement" },
            { key: "quantity", label: "Qty", align: "right", render: (r) => formatNumber(r.quantity) },
            { key: "remarks", label: "Remarks" },
          ]}
          data={selected?.stockHistory || []}
          emptyTitle="No stock history"
        />
      </FormModal>
    </div>
  );
}

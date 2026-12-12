"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Pencil, Plus } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { formatCurrency, formatWeight } from "@/utils/formatters";

const materialSchema = z.object({
  name: z.string().min(2, "Product / Raw material name required"),
  category: z.string().min(2, "Category required"),
  supplierId: z.string().optional(),
  unit: z.string().min(1, "Unit required"),
  purchaseRate: z.coerce.number().min(0),
  truckNumber: z.string().optional(),
  grossWeight: z.coerce.number().min(0).optional(),
  bagDeduction: z.coerce.number().min(0).optional(),
  netWeight: z.coerce.number().min(0).optional(),
});

export default function RawMaterialMasterPage() {
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => feedService.getRawMaterials(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });
  const suppliersQuery = useApiQuery(() =>
    feedService.getSuppliers({ pageSize: 200 })
  );

  const rows = Array.isArray(data) ? data : data?.items || [];
  const suppliers = Array.isArray(suppliersQuery.data)
    ? suppliersQuery.data
    : suppliersQuery.data?.items || [];

  const form = useForm({
    resolver: zodResolver(materialSchema),
    defaultValues: {
      name: "",
      category: "GRAIN",
      supplierId: "",
      unit: "kg",
      purchaseRate: 0,
      truckNumber: "",
      grossWeight: 0,
      bagDeduction: 0,
      netWeight: 0,
    },
  });

  const gross = Number(form.watch("grossWeight") || 0);
  const bagDed = Number(form.watch("bagDeduction") || 0);
  const computedNet = Math.max(0, gross - bagDed);

  const handleSave = async (values) => {
    try {
      const payload = {
        ...values,
        netWeight: values.netWeight || computedNet,
      };
      if (modalMode === "edit" && selected) {
        await feedService.updateRawMaterial(selected.id, payload);
        toast.success("Raw material updated.");
      } else {
        await feedService.createRawMaterial(payload);
        toast.success("Raw material created.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save raw material.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Product / Raw Material Master"
        subtitle="Configure feed raw materials, supplier mappings, rates, stock levels, and weighment parameters."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              form.reset({
                name: "",
                category: "GRAIN",
                supplierId: "",
                unit: "kg",
                purchaseRate: 0,
                truckNumber: "",
                grossWeight: 0,
                bagDeduction: 0,
                netWeight: 0,
              });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Raw Material
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search product or category..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "name", label: "Product Name" },
          { key: "category", label: "Category" },
          { key: "supplierName", label: "Mapped Supplier", render: (r) => r.supplierName || "—" },
          { key: "unit", label: "Unit" },
          { key: "purchaseRate", label: "Purchase Rate", align: "right", render: (r) => formatCurrency(r.purchaseRate) },
          { key: "currentStock", label: "Available Stock", align: "right", render: (r) => formatWeight(r.currentStock ?? 0, r.unit || "kg") },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (r) => (
              <button
                type="button"
                onClick={() => {
                  setSelected(r);
                  form.reset({
                    name: r.name || "",
                    category: r.category || "GRAIN",
                    supplierId: r.supplierId ? String(r.supplierId) : "",
                    unit: r.unit || "kg",
                    purchaseRate: r.purchaseRate ?? 0,
                    truckNumber: r.truckNumber || "",
                    grossWeight: r.grossWeight ?? 0,
                    bagDeduction: r.bagDeduction ?? 0,
                    netWeight: r.netWeight ?? 0,
                  });
                  setModalMode("edit");
                }}
                className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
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
        open={modalMode === "add" || modalMode === "edit"}
        onClose={() => setModalMode(null)}
        title={modalMode === "edit" ? "Edit Raw Material" : "Add Raw Material"}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="raw-material-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Material
            </button>
          </>
        }
      >
        <form id="raw-material-form" onSubmit={form.handleSubmit(handleSave)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Product Name" name="name" required placeholder="e.g. Yellow Maize / Soya DOC" register={form.register} error={form.formState.errors.name} />
          <FormSelect
            label="Category"
            name="category"
            required
            register={form.register}
            options={[
              { value: "GRAIN", label: "Grain / Maize / Bajra" },
              { value: "PROTEIN_MEAL", label: "Protein Meal (Soya / Groundnut)" },
              { value: "MINERAL", label: "Minerals & Shell Grit" },
              { value: "ADDITIVE", label: "Supplements & Additives" },
            ]}
          />
          <FormSelect
            label="Default Supplier"
            name="supplierId"
            register={form.register}
            placeholder="Select supplier (optional)"
            options={suppliers.map((s) => ({ value: String(s.id), label: s.name }))}
          />
          <FormInput label="Unit" name="unit" required placeholder="kg / tonne / bag" register={form.register} error={form.formState.errors.unit} />
          <FormInput label="Purchase Rate (₹)" name="purchaseRate" type="number" step="0.01" register={form.register} />
          <FormInput label="Truck Number (if opening load)" name="truckNumber" register={form.register} />
          <FormInput label="Gross Weight (kg)" name="grossWeight" type="number" step="0.01" register={form.register} />
          <FormInput label="Bag Deduction (kg)" name="bagDeduction" type="number" step="0.01" register={form.register} />
          <div className="sm:col-span-2 rounded-lg bg-[#f8faf7] border border-[#e2e8e1] px-4 py-2.5 flex justify-between text-xs">
            <span className="text-[#5c6b61]">Calculated Net Weight (Gross - Bag Deduction)</span>
            <strong className="text-[#14532d]">{formatWeight(computedNet, "kg")}</strong>
          </div>
        </form>
      </FormModal>
    </div>
  );
}

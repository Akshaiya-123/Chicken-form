"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { ArrowRightLeft, Building, Plus, Skull, Warehouse } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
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
import { formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const buildingSchema = z.object({
  name: z.string().min(2, "Building / Layer name is required"),
  code: z.string().min(1, "Code is required"),
  capacity: z.coerce.number().int().positive("Capacity must be > 0"),
  location: z.string().optional(),
});

const allocateSchema = z.object({
  layerId: z.string().min(1, "Select layer building"),
  batchCode: z.string().min(2, "Batch code required"),
  birdCount: z.coerce.number().int().positive("Bird count must be > 0"),
  allocationDate: z.string().min(1, "Date required"),
  remarks: z.string().optional(),
});

const transferSchema = z.object({
  fromLayerBatchId: z.string().min(1, "Select source allocation"),
  toLayerId: z.string().min(1, "Select target layer"),
  quantity: z.coerce.number().int().positive("Quantity must be > 0"),
  transferDate: z.string().min(1, "Date required"),
  remarks: z.string().optional(),
});

const mortalitySchema = z.object({
  date: z.string().min(1, "Date required"),
  count: z.coerce.number().int().positive("Count must be > 0"),
  reason: z.string().min(2, "Reason required"),
});

export default function LayerManagementPage() {
  const [activeTab, setActiveTab] = useState("allocations"); // 'allocations' | 'buildings'
  const [modalMode, setModalMode] = useState(null); // 'building' | 'allocate' | 'transfer' | 'mortality'
  const [selectedRow, setSelectedRow] = useState(null);

  const layersQuery = useApiQuery((p) => poultryService.getLayers(p), {
    page: 1,
    pageSize: 10,
    search: "",
  });
  const buildingsQuery = useApiQuery(() =>
    poultryService.getLayerBuildings({ pageSize: 100 })
  );

  const layerBatches = Array.isArray(layersQuery.data)
    ? layersQuery.data
    : layersQuery.data?.items || [];
  const buildings = Array.isArray(buildingsQuery.data)
    ? buildingsQuery.data
    : buildingsQuery.data?.items || [];

  const buildingForm = useForm({ resolver: zodResolver(buildingSchema) });
  const allocateForm = useForm({
    resolver: zodResolver(allocateSchema),
    defaultValues: { allocationDate: toInputDate(new Date()) },
  });
  const transferForm = useForm({
    resolver: zodResolver(transferSchema),
    defaultValues: { transferDate: toInputDate(new Date()) },
  });
  const mortalityForm = useForm({
    resolver: zodResolver(mortalitySchema),
    defaultValues: { date: toInputDate(new Date()) },
  });

  const handleSaveBuilding = async (values) => {
    try {
      await poultryService.createLayerBuilding(values);
      toast.success("Layer building created.");
      setModalMode(null);
      buildingsQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to create layer building.");
    }
  };

  const handleAllocate = async (values) => {
    try {
      await poultryService.allocateLayerBatch(values);
      toast.success("Batch allocated to layer.");
      setModalMode(null);
      layersQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to allocate batch.");
    }
  };

  const handleTransfer = async (values) => {
    try {
      await poultryService.transferBetweenLayers(values);
      toast.success("Layer transfer completed.");
      setModalMode(null);
      layersQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to transfer between layers.");
    }
  };

  const handleMortality = async (values) => {
    try {
      await poultryService.recordLayerMortality(selectedRow.id, values);
      toast.success("Layer mortality recorded.");
      setModalMode(null);
      layersQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record layer mortality.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Layer Management"
        subtitle="Manage layer buildings, batch allocations, layer-to-layer transfers, daily mortality, and lifecycle counts."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                buildingForm.reset();
                setModalMode("building");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1c2420] hover:bg-[#f5f7f4] cursor-pointer"
            >
              <Building className="h-4 w-4 text-[#14532d]" />
              Add Layer Building
            </button>
            <button
              type="button"
              onClick={() => {
                allocateForm.reset({ allocationDate: toInputDate(new Date()) });
                setModalMode("allocate");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Allocate Batch
            </button>
            <button
              type="button"
              onClick={() => {
                transferForm.reset({ transferDate: toInputDate(new Date()) });
                setModalMode("transfer");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532d] bg-white px-3.5 py-2 text-xs font-semibold text-[#14532d] hover:bg-[#ecfdf3] cursor-pointer"
            >
              <ArrowRightLeft className="h-4 w-4" />
              Layer Transfer
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#e2e8e1]">
        <button
          type="button"
          onClick={() => setActiveTab("allocations")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "allocations"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61] hover:text-[#1c2420]"
          }`}
        >
          Layer Batches &amp; Lifecycle
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("buildings")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "buildings"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61] hover:text-[#1c2420]"
          }`}
        >
          Layer Buildings ({buildings.length})
        </button>
      </div>

      {activeTab === "allocations" ? (
        <>
          <FilterPanel onReset={() => layersQuery.setParams({ page: 1, search: "" })}>
            <SearchBar
              value={layersQuery.params.search}
              onChange={(search) => layersQuery.setParams({ search, page: 1 })}
              placeholder="Search layer or batch..."
            />
          </FilterPanel>

          <DataTable
            columns={[
              { key: "layerName", label: "Layer Building" },
              { key: "batchCode", label: "Batch / Sub-Batch" },
              { key: "lifecycleStage", label: "Lifecycle Stage", render: (r) => r.lifecycleStage || (r.ageWeeks ? `Week ${r.ageWeeks}` : "Laying") },
              { key: "initialCount", label: "Allocated", align: "right", render: (r) => formatNumber(r.initialCount) },
              { key: "mortalityCount", label: "Mortality", align: "right", render: (r) => formatNumber(r.mortalityCount ?? 0) },
              {
                key: "currentCount",
                label: "Active Hens",
                align: "right",
                render: (r) => (
                  <span className="font-semibold text-[#14532d]">
                    {formatNumber(r.currentCount)}
                  </span>
                ),
              },
              { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
              {
                key: "actions",
                label: "Actions",
                align: "right",
                render: (r) => (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRow(r);
                      mortalityForm.reset({ date: toInputDate(new Date()) });
                      setModalMode("mortality");
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Skull className="h-3.5 w-3.5" />
                    Mortality
                  </button>
                ),
              },
            ]}
            data={layerBatches}
            isLoading={layersQuery.isLoading}
            error={layersQuery.error}
            onRetry={layersQuery.refetch}
            pagination={
              layersQuery.meta || {
                page: layersQuery.params.page,
                pageSize: layersQuery.params.pageSize,
                total: layerBatches.length,
              }
            }
            onPageChange={(page) => layersQuery.setParams({ page })}
          />
        </>
      ) : (
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Building Name" },
            { key: "location", label: "Location" },
            { key: "capacity", label: "Capacity", align: "right", render: (r) => formatNumber(r.capacity) },
            { key: "occupiedCount", label: "Current Birds", align: "right", render: (r) => formatNumber(r.occupiedCount ?? 0) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
          ]}
          data={buildings}
          isLoading={buildingsQuery.isLoading}
          error={buildingsQuery.error}
          onRetry={buildingsQuery.refetch}
          emptyTitle="No layer buildings configured"
          emptyDescription="Add Layer 1, Layer 2, or additional layer sheds to allocate batches."
        />
      )}

      {/* Building Modal */}
      <FormModal
        open={modalMode === "building"}
        onClose={() => setModalMode(null)}
        title="Add Layer Building"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="layer-building-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Building
            </button>
          </>
        }
      >
        <form id="layer-building-form" onSubmit={buildingForm.handleSubmit(handleSaveBuilding)} className="space-y-4">
          <FormInput label="Building Name" name="name" required placeholder="e.g. Layer 1" register={buildingForm.register} error={buildingForm.formState.errors.name} />
          <FormInput label="Code" name="code" required placeholder="e.g. LYR-01" register={buildingForm.register} error={buildingForm.formState.errors.code} />
          <FormInput label="Capacity (Birds)" name="capacity" type="number" required register={buildingForm.register} error={buildingForm.formState.errors.capacity} />
          <FormInput label="Location / Block" name="location" register={buildingForm.register} />
        </form>
      </FormModal>

      {/* Allocate Batch Modal */}
      <FormModal
        open={modalMode === "allocate"}
        onClose={() => setModalMode(null)}
        title="Allocate Batch to Layer"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="allocate-layer-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Allocate Batch
            </button>
          </>
        }
      >
        <form id="allocate-layer-form" onSubmit={allocateForm.handleSubmit(handleAllocate)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            label="Layer Building"
            name="layerId"
            required
            register={allocateForm.register}
            error={allocateForm.formState.errors.layerId}
            options={buildings.map((b) => ({ value: String(b.id), label: b.name }))}
          />
          <DatePicker label="Allocation Date" name="allocationDate" required register={allocateForm.register} error={allocateForm.formState.errors.allocationDate} />
          <FormInput label="Batch Code" name="batchCode" required register={allocateForm.register} error={allocateForm.formState.errors.batchCode} />
          <FormInput label="Bird Count" name="birdCount" type="number" required register={allocateForm.register} error={allocateForm.formState.errors.birdCount} />
          <FormTextarea label="Remarks" name="remarks" register={allocateForm.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      {/* Transfer Modal */}
      <FormModal
        open={modalMode === "transfer"}
        onClose={() => setModalMode(null)}
        title="Layer-to-Layer Transfer"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="layer-transfer-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Transfer Birds
            </button>
          </>
        }
      >
        <form id="layer-transfer-form" onSubmit={transferForm.handleSubmit(handleTransfer)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormSelect
            label="Source Layer Batch"
            name="fromLayerBatchId"
            required
            register={transferForm.register}
            error={transferForm.formState.errors.fromLayerBatchId}
            options={layerBatches.map((lb) => ({
              value: String(lb.id),
              label: `${lb.layerName} - ${lb.batchCode} (${formatNumber(lb.currentCount)})`,
            }))}
            className="sm:col-span-2"
          />
          <FormSelect
            label="Target Layer Building"
            name="toLayerId"
            required
            register={transferForm.register}
            error={transferForm.formState.errors.toLayerId}
            options={buildings.map((b) => ({ value: String(b.id), label: b.name }))}
          />
          <FormInput label="Quantity" name="quantity" type="number" required register={transferForm.register} error={transferForm.formState.errors.quantity} />
          <DatePicker label="Transfer Date" name="transferDate" required register={transferForm.register} error={transferForm.formState.errors.transferDate} />
          <FormTextarea label="Remarks" name="remarks" register={transferForm.register} className="sm:col-span-2" />
        </form>
      </FormModal>

      {/* Mortality Modal */}
      <FormModal
        open={modalMode === "mortality"}
        onClose={() => setModalMode(null)}
        title={`Layer Mortality – ${selectedRow?.layerName || ""} (${selectedRow?.batchCode || ""})`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="layer-mortality-form" className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Record Mortality
            </button>
          </>
        }
      >
        <form id="layer-mortality-form" onSubmit={mortalityForm.handleSubmit(handleMortality)} className="space-y-4">
          <DatePicker label="Date" name="date" required register={mortalityForm.register} />
          <FormInput label="Mortality Count" name="count" type="number" required register={mortalityForm.register} error={mortalityForm.formState.errors.count} />
          <FormTextarea label="Reason" name="reason" required register={mortalityForm.register} error={mortalityForm.formState.errors.reason} />
        </form>
      </FormModal>
    </div>
  );
}

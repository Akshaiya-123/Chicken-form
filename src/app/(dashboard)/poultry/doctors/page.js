"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { CalendarPlus, Eye, Plus } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatCurrency, formatDate, toInputDate } from "@/utils/formatters";

const doctorSchema = z.object({
  name: z.string().min(2, "Doctor name required"),
  contactNumber: z.string().min(8, "Valid contact details required"),
  specialization: z.string().min(2, "Specialization required"),
  clinicAddress: z.string().optional(),
});

const visitSchema = z.object({
  visitDate: z.string().min(1, "Visit date required"),
  layerOrBatch: z.string().min(1, "Specify layer or batch"),
  diagnosis: z.string().min(2, "Diagnosis / notes required"),
  consultationFee: z.coerce.number().min(0),
});

export default function DoctorManagementPage() {
  const [modalMode, setModalMode] = useState(null); // 'add' | 'visit' | 'history'
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getDoctors(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];
  const docForm = useForm({ resolver: zodResolver(doctorSchema) });
  const visitForm = useForm({
    resolver: zodResolver(visitSchema),
    defaultValues: {
      visitDate: toInputDate(new Date()),
      layerOrBatch: "",
      diagnosis: "",
      consultationFee: 0,
    },
  });

  const handleCreateDoctor = async (values) => {
    try {
      await poultryService.createDoctor(values);
      toast.success("Doctor added.");
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save doctor.");
    }
  };

  const handleRecordVisit = async (values) => {
    try {
      await poultryService.recordDoctorVisit({
        doctorId: selectedDoctor.id,
        ...values,
      });
      toast.success("Doctor visit recorded.");
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to record doctor visit.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Doctor Management"
        subtitle="Manage veterinary doctors, specializations, and farm visit history."
        actions={
          <button
            type="button"
            onClick={() => {
              docForm.reset();
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Doctor
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search doctor name or specialization..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "name", label: "Doctor Name" },
          { key: "contactNumber", label: "Contact Details" },
          { key: "specialization", label: "Specialization" },
          { key: "lastVisitDate", label: "Last Visit", render: (r) => formatDate(r.lastVisitDate) },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (r) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDoctor(r);
                    visitForm.reset({
                      visitDate: toInputDate(new Date()),
                      layerOrBatch: "",
                      diagnosis: "",
                      consultationFee: 0,
                    });
                    setModalMode("visit");
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#bbf7d0] bg-[#ecfdf3] px-2.5 py-1 text-xs font-medium text-[#14532d] cursor-pointer"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Log Visit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDoctor(r);
                    setModalMode("history");
                  }}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                  title="Visit History"
                >
                  <Eye className="h-3.5 w-3.5" />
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
        open={modalMode === "add"}
        onClose={() => setModalMode(null)}
        title="Add Veterinary Doctor"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="doctor-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Doctor
            </button>
          </>
        }
      >
        <form id="doctor-form" onSubmit={docForm.handleSubmit(handleCreateDoctor)} className="space-y-4">
          <FormInput label="Doctor Name" name="name" required register={docForm.register} error={docForm.formState.errors.name} />
          <FormInput label="Contact Details" name="contactNumber" required register={docForm.register} error={docForm.formState.errors.contactNumber} />
          <FormInput label="Specialization" name="specialization" required placeholder="e.g. Avian Pathology" register={docForm.register} error={docForm.formState.errors.specialization} />
          <FormInput label="Clinic / Location" name="clinicAddress" register={docForm.register} />
        </form>
      </FormModal>

      <FormModal
        open={modalMode === "visit"}
        onClose={() => setModalMode(null)}
        title={`Log Doctor Visit – ${selectedDoctor?.name || ""}`}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="visit-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Visit
            </button>
          </>
        }
      >
        <form id="visit-form" onSubmit={visitForm.handleSubmit(handleRecordVisit)} className="space-y-4">
          <DatePicker label="Visit Date" name="visitDate" required register={visitForm.register} />
          <FormInput label="Layer / Batch Inspected" name="layerOrBatch" required register={visitForm.register} error={visitForm.formState.errors.layerOrBatch} />
          <FormInput label="Consultation Fee (₹)" name="consultationFee" type="number" step="0.01" register={visitForm.register} />
          <FormTextarea label="Diagnosis & Prescription" name="diagnosis" required register={visitForm.register} error={visitForm.formState.errors.diagnosis} />
        </form>
      </FormModal>

      <FormModal
        open={modalMode === "history"}
        onClose={() => setModalMode(null)}
        title={`Visit History – ${selectedDoctor?.name || ""}`}
        size="lg"
      >
        <DataTable
          columns={[
            { key: "visitDate", label: "Date", render: (r) => formatDate(r.visitDate) },
            { key: "layerOrBatch", label: "Layer / Batch" },
            { key: "diagnosis", label: "Diagnosis / Notes" },
            { key: "consultationFee", label: "Fee", align: "right", render: (r) => formatCurrency(r.consultationFee) },
          ]}
          data={selectedDoctor?.visitHistory || []}
          emptyTitle="No visits logged"
          emptyDescription="Recorded visits for this doctor will appear here."
        />
      </FormModal>
    </div>
  );
}

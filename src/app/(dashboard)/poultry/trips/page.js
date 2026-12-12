"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Plus } from "lucide-react";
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

const tripSchema = z.object({
  tripDate: z.string().min(1, "Trip date required"),
  vehicleNumber: z.string().min(2, "Vehicle details required"),
  driverName: z.string().optional(),
  routeDetails: z.string().optional(),
  petrolExpense: z.coerce.number().min(0),
  otherAllowances: z.coerce.number().min(0),
  salaryExpense: z.coerce.number().min(0),
  remarks: z.string().optional(),
});

export default function TripManagementPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getTrips(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      tripDate: toInputDate(new Date()),
      vehicleNumber: "",
      driverName: "",
      routeDetails: "",
      petrolExpense: 0,
      otherAllowances: 0,
      salaryExpense: 0,
      remarks: "",
    },
  });

  const previewTotal =
    Number(watch("petrolExpense") || 0) +
    Number(watch("otherAllowances") || 0) +
    Number(watch("salaryExpense") || 0);

  const onSubmit = async (values) => {
    try {
      await poultryService.createTrip(values);
      toast.success("Trip expense recorded.");
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save trip entry.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Trip Management"
        subtitle="Track delivery vehicles, trip dates, petrol expenses, allowances, and salary-related trip costs."
        actions={
          <button
            type="button"
            onClick={() => {
              reset({
                tripDate: toInputDate(new Date()),
                vehicleNumber: "",
                driverName: "",
                routeDetails: "",
                petrolExpense: 0,
                otherAllowances: 0,
                salaryExpense: 0,
                remarks: "",
              });
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Trip Entry
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search vehicle number or route..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "tripDate", label: "Trip Date", render: (r) => formatDate(r.tripDate) },
          { key: "vehicleNumber", label: "Vehicle Details" },
          { key: "driverName", label: "Driver" },
          { key: "routeDetails", label: "Route / Mandal" },
          { key: "petrolExpense", label: "Petrol", align: "right", render: (r) => formatCurrency(r.petrolExpense) },
          { key: "otherAllowances", label: "Allowances", align: "right", render: (r) => formatCurrency(r.otherAllowances) },
          { key: "salaryExpense", label: "Salary Exp.", align: "right", render: (r) => formatCurrency(r.salaryExpense) },
          {
            key: "totalExpense",
            label: "Total Trip Expense",
            align: "right",
            render: (r) => (
              <span className="font-bold text-[#14532d]">
                {formatCurrency(r.totalExpense)}
              </span>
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Trip Entry"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="trip-form" disabled={isSubmitting} className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Trip
            </button>
          </>
        }
      >
        <form id="trip-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DatePicker label="Trip Date" name="tripDate" required register={register} error={errors.tripDate} />
          <FormInput label="Vehicle Details" name="vehicleNumber" required placeholder="e.g. AP 39 XX 1234" register={register} error={errors.vehicleNumber} />
          <FormInput label="Driver Name" name="driverName" register={register} />
          <FormInput label="Route / Mandal" name="routeDetails" register={register} />
          <FormInput label="Petrol Expenses (₹)" name="petrolExpense" type="number" step="0.01" register={register} />
          <FormInput label="Other Allowances (₹)" name="otherAllowances" type="number" step="0.01" register={register} />
          <FormInput label="Salary-Related Expenses (₹)" name="salaryExpense" type="number" step="0.01" register={register} className="sm:col-span-2" />
          <div className="sm:col-span-2 rounded-lg border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-2.5 flex justify-between text-xs">
            <span className="font-medium text-[#14532d]">Total Trip Expense (Entered)</span>
            <span className="font-bold text-[#14532d]">{formatCurrency(previewTotal)}</span>
          </div>
          <FormTextarea label="Remarks" name="remarks" register={register} className="sm:col-span-2" />
        </form>
      </FormModal>
    </div>
  );
}

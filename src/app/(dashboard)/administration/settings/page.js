"use client";

import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Save } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { FormInput } from "@/components/forms/FormInput";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { ErrorState } from "@/components/common/ErrorState";

export default function SystemSettingsPage() {
  const { data, isLoading, error, refetch } = useApiQuery(() =>
    adminService.getSettings()
  );

  const form = useForm({
    values: {
      companyName: data?.companyName || "N.S.R Poultry Farms & Feeds",
      gstin: data?.gstin || "",
      contactPhone: data?.contactPhone || "",
      address: data?.address || "",
      eggsPerTray: data?.eggsPerTray ?? 30,
      requireStockVerification: Boolean(data?.requireStockVerification ?? true),
    },
  });

  const onSubmit = async (values) => {
    try {
      await adminService.updateSettings({
        ...values,
        eggsPerTray: Number(values.eggsPerTray),
      });
      toast.success("System settings saved.");
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to update settings.");
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="System Settings"
        subtitle="Configure N.S.R Poultry organization details, tray conversion standards, and approval policies."
      />

      {isLoading ? (
        <LoadingSkeleton rows={4} columns={2} />
      ) : error && !data ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="rounded-xl border border-[#e2e8e1] bg-white p-6 space-y-4 shadow-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput label="Company Name" name="companyName" register={form.register} />
            <FormInput label="GSTIN" name="gstin" register={form.register} />
            <FormInput label="Contact Phone" name="contactPhone" register={form.register} />
            <FormInput label="Eggs per Tray" name="eggsPerTray" type="number" register={form.register} />
            <FormInput label="Farm / Mill Address" name="address" register={form.register} className="sm:col-span-2" />
          </div>

          <label className="flex items-center gap-2.5 pt-2 text-xs font-medium text-[#1c2420] cursor-pointer">
            <input
              type="checkbox"
              {...form.register("requireStockVerification")}
              className="h-4 w-4 accent-[#14532d]"
            />
            Require Stock Verifier approval before committing daily entries &amp; returns to finalized stock
          </label>

          <div className="flex justify-end pt-3 border-t border-[#eef2ed]">
            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

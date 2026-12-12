"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Pencil, Plus } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { formatNumber } from "@/utils/formatters";

const roleSchema = z.object({
  name: z.string().min(2, "Role name required"),
  description: z.string().optional(),
});

export default function RoleManagementPage() {
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);

  const { data, isLoading, error, refetch } = useApiQuery(() =>
    adminService.getRoles({ pageSize: 100 })
  );

  const rows = Array.isArray(data) ? data : data?.items || [];
  const form = useForm({ resolver: zodResolver(roleSchema) });

  const handleSave = async (values) => {
    try {
      if (modalMode === "edit" && selected) {
        await adminService.updateRole(selected.id, values);
        toast.success("Role updated.");
      } else {
        await adminService.createRole(values);
        toast.success("Role created.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save role.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Role Management"
        subtitle="Define operational roles (e.g., Farm Manager, Verifier, Feed Mill Operator, Accounts)."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              form.reset({ name: "", description: "" });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Role
          </button>
        }
      />

      <DataTable
        columns={[
          { key: "name", label: "Role Name" },
          { key: "description", label: "Description", render: (r) => r.description || "—" },
          { key: "userCount", label: "Assigned Users", align: "right", render: (r) => formatNumber(r.userCount ?? 0) },
          {
            key: "actions",
            label: "Edit",
            align: "right",
            render: (r) => (
              <button
                type="button"
                onClick={() => {
                  setSelected(r);
                  form.reset({ name: r.name || "", description: r.description || "" });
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
      />

      <FormModal
        open={modalMode === "add" || modalMode === "edit"}
        onClose={() => setModalMode(null)}
        title={modalMode === "edit" ? "Edit Role" : "Create Role"}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="role-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save Role
            </button>
          </>
        }
      >
        <form id="role-form" onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
          <FormInput label="Role Name" name="name" required register={form.register} error={form.formState.errors.name} />
          <FormTextarea label="Description" name="description" register={form.register} />
        </form>
      </FormModal>
    </div>
  );
}

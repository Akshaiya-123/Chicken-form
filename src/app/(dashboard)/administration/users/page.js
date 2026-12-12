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
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";

const userSchema = z.object({
  name: z.string().min(2, "Full name required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  roleId: z.string().min(1, "Select role"),
  status: z.string().default("ACTIVE"),
  password: z.string().optional(),
});

export default function UserManagementPage() {
  const [modalMode, setModalMode] = useState(null);
  const [selected, setSelected] = useState(null);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => adminService.getUsers(p), {
      page: 1,
      pageSize: 10,
      search: "",
    });
  const rolesQuery = useApiQuery(() => adminService.getRoles({ pageSize: 100 }));

  const rows = Array.isArray(data) ? data : data?.items || [];
  const roles = Array.isArray(rolesQuery.data)
    ? rolesQuery.data
    : rolesQuery.data?.items || [];

  const form = useForm({ resolver: zodResolver(userSchema) });

  const handleSave = async (values) => {
    try {
      if (modalMode === "edit" && selected) {
        const payload = { ...values };
        if (!payload.password) delete payload.password;
        await adminService.updateUser(selected.id, payload);
        toast.success("User updated.");
      } else {
        if (!values.password || values.password.length < 6) {
          toast.error("Password of at least 6 characters is required for new users.");
          return;
        }
        await adminService.createUser(values);
        toast.success("User created.");
      }
      setModalMode(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save user.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Management"
        subtitle="Create ERP user accounts, assign roles, and manage account status."
        actions={
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              form.reset({
                name: "",
                email: "",
                phone: "",
                roleId: "",
                status: "ACTIVE",
                password: "",
              });
              setModalMode("add");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add User
          </button>
        }
      />

      <FilterPanel onReset={() => setParams({ page: 1, search: "" })}>
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search name or email..."
        />
      </FilterPanel>

      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
          { key: "roleName", label: "Role", render: (r) => r.role?.name || r.roleName || "—" },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
          {
            key: "actions",
            label: "Edit",
            align: "right",
            render: (r) => (
              <button
                type="button"
                onClick={() => {
                  setSelected(r);
                  form.reset({
                    name: r.name || "",
                    email: r.email || "",
                    phone: r.phone || "",
                    roleId: r.roleId ? String(r.roleId) : r.role?.id ? String(r.role.id) : "",
                    status: r.status || "ACTIVE",
                    password: "",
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
        title={modalMode === "edit" ? "Edit User" : "Add User"}
        footer={
          <>
            <button type="button" onClick={() => setModalMode(null)} className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="user-form" className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              Save User
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={form.handleSubmit(handleSave)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Full Name" name="name" required register={form.register} error={form.formState.errors.name} />
          <FormInput label="Email Address" name="email" type="email" required register={form.register} error={form.formState.errors.email} />
          <FormInput label="Phone Number" name="phone" register={form.register} />
          <FormSelect
            label="Role"
            name="roleId"
            required
            register={form.register}
            error={form.formState.errors.roleId}
            options={roles.map((r) => ({ value: String(r.id), label: r.name }))}
          />
          <FormSelect
            label="Status"
            name="status"
            register={form.register}
            options={[
              { value: "ACTIVE", label: "Active" },
              { value: "INACTIVE", label: "Inactive" },
            ]}
          />
          <FormInput
            label={modalMode === "edit" ? "New Password (Optional)" : "Password"}
            name="password"
            type="password"
            required={modalMode === "add"}
            register={form.register}
          />
        </form>
      </FormModal>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Save } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { ErrorState } from "@/components/common/ErrorState";

export default function PermissionsPage() {
  const rolesQuery = useApiQuery(() => adminService.getRoles({ pageSize: 100 }));
  const permsQuery = useApiQuery(() => adminService.getPermissions());

  const roles = useMemo(
    () =>
      Array.isArray(rolesQuery.data)
        ? rolesQuery.data
        : rolesQuery.data?.items || [],
    [rolesQuery.data]
  );

  const allPermissions = useMemo(
    () =>
      Array.isArray(permsQuery.data)
        ? permsQuery.data
        : permsQuery.data?.items || [],
    [permsQuery.data]
  );

  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [editedMap, setEditedMap] = useState({});
  const [saving, setSaving] = useState(false);

  const activeRoleId = selectedRoleId || (roles[0] ? String(roles[0].id) : "");
  const activeRole = roles.find((r) => String(r.id) === activeRoleId);
  const checkedKeys = editedMap[activeRoleId] ?? activeRole?.permissions ?? [];

  const handleSelectRole = (id) => {
    setSelectedRoleId(id);
  };

  const togglePerm = (key) => {
    if (!activeRoleId) return;
    setEditedMap((prev) => {
      const current = prev[activeRoleId] ?? activeRole?.permissions ?? [];
      const next = current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key];
      return { ...prev, [activeRoleId]: next };
    });
  };

  const handleSave = async () => {
    if (!activeRoleId) return;
    setSaving(true);
    try {
      await adminService.updateRolePermissions(activeRoleId, {
        permissions: checkedKeys,
      });
      toast.success("Role permissions updated.");
      rolesQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to update permissions.");
    } finally {
      setSaving(false);
    }
  };

  const grouped = allPermissions.reduce((acc, p) => {
    const key = typeof p === "string" ? p : p.key || p.code;
    const label = typeof p === "string" ? p : p.label || p.name || key;
    const moduleGroup =
      (typeof p === "object" && p.module) || key.split(".")[0] || "general";
    if (!acc[moduleGroup]) acc[moduleGroup] = [];
    acc[moduleGroup].push({ key, label });
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <PageHeader
        title="Permissions Matrix"
        subtitle="Configure backend-enforced module & action permissions per role."
        actions={
          <button
            type="button"
            disabled={saving || !activeRoleId}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Permissions"}
          </button>
        }
      />

      {rolesQuery.isLoading || permsQuery.isLoading ? (
        <LoadingSkeleton rows={6} columns={3} />
      ) : rolesQuery.error || permsQuery.error ? (
        <ErrorState
          message={rolesQuery.error || permsQuery.error}
          onRetry={() => {
            rolesQuery.refetch();
            permsQuery.refetch();
          }}
        />
      ) : (
        <div className="rounded-xl border border-[#e2e8e1] bg-white p-5 space-y-5 shadow-xs">
          <div className="max-w-xs">
            <label className="block text-xs font-semibold uppercase text-[#415046] mb-1.5">
              Select Role
            </label>
            <select
              value={activeRoleId}
              onChange={(e) => handleSelectRole(e.target.value)}
              className="w-full rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-sm"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(grouped).map(([moduleGroup, perms]) => (
              <div
                key={moduleGroup}
                className="rounded-xl border border-[#e2e8e1] bg-[#fafcf9] p-4 space-y-2.5"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
                  {moduleGroup}
                </h3>
                <div className="space-y-1.5">
                  {perms.map((p) => (
                    <label
                      key={p.key}
                      className="flex items-center gap-2 text-xs text-[#1c2420] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checkedKeys.includes(p.key)}
                        onChange={() => togglePerm(p.key)}
                        className="h-4 w-4 accent-[#14532d]"
                      />
                      <span>{p.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

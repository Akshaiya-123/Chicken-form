"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { CheckCircle2 } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FilterPanel } from "@/components/common/FilterPanel";
import { formatDate, toInputDate } from "@/utils/formatters";

export default function AttendanceManagementPage() {
  const [activeTab, setActiveTab] = useState("daily"); // 'daily' | 'history'
  const [attendanceDate, setAttendanceDate] = useState(() =>
    toInputDate(new Date())
  );
  const [overrides, setOverrides] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const employeesQuery = useApiQuery(() =>
    poultryService.getEmployees({ pageSize: 200 })
  );
  const historyQuery = useApiQuery((p) => poultryService.getAttendance(p), {
    page: 1,
    pageSize: 15,
    date: "",
  });

  const employees = useMemo(
    () =>
      Array.isArray(employeesQuery.data)
        ? employeesQuery.data
        : employeesQuery.data?.items || [],
    [employeesQuery.data]
  );

  const historyRows = Array.isArray(historyQuery.data)
    ? historyQuery.data
    : historyQuery.data?.items || [];

  const sheet = useMemo(
    () =>
      employees.map((emp) => {
        const patch = overrides[emp.id] || {};
        return {
          employeeId: emp.id,
          name: emp.name || emp.fullName,
          role: emp.designation || emp.role || "Farm Staff",
          status: patch.status ?? "PRESENT",
          leaveReason: patch.leaveReason ?? "",
        };
      }),
    [employees, overrides]
  );

  const updateRow = (employeeId, field, val) => {
    setOverrides((prev) => ({
      ...prev,
      [employeeId]: {
        ...(prev[employeeId] || {}),
        [field]: val,
      },
    }));
  };

  const handleSaveAttendance = async () => {
    const missingReason = sheet.find(
      (r) => (r.status === "LEAVE" || r.status === "ABSENT") && !r.leaveReason.trim()
    );
    if (missingReason) {
      toast.error(`Please provide a leave/absence reason for ${missingReason.name}.`);
      return;
    }
    setSubmitting(true);
    try {
      await poultryService.submitAttendance({
        date: attendanceDate,
        records: sheet,
      });
      toast.success("Daily attendance saved.");
      historyQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to submit daily attendance.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Attendance Management"
        subtitle="Manage employee daily attendance (Present / Absent / Leave), leave reasons, and attendance history."
      />

      <div className="flex gap-2 border-b border-[#e2e8e1]">
        <button
          type="button"
          onClick={() => setActiveTab("daily")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "daily"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Daily Attendance Entry
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "history"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Attendance History
        </button>
      </div>

      {activeTab === "daily" ? (
        <div className="space-y-4">
          <FilterPanel
            rightSlot={
              <button
                type="button"
                disabled={submitting || sheet.length === 0}
                onClick={handleSaveAttendance}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? "Saving..." : "Submit Daily Attendance"}
              </button>
            }
          >
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
                Attendance Date
              </label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="rounded-lg border border-[#d4ddd3] bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </FilterPanel>

          <DataTable
            columns={[
              { key: "name", label: "Employee" },
              { key: "role", label: "Role / Department" },
              {
                key: "status",
                label: "Attendance Status",
                render: (r) => (
                  <select
                    value={r.status}
                    onChange={(e) =>
                      updateRow(r.employeeId, "status", e.target.value)
                    }
                    className="rounded-lg border border-[#d4ddd3] bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="PRESENT">Present</option>
                    <option value="HALF_DAY">Half Day</option>
                    <option value="ABSENT">Absent</option>
                    <option value="LEAVE">On Leave</option>
                  </select>
                ),
              },
              {
                key: "leaveReason",
                label: "Leave / Absence Reason",
                render: (r) => (
                  <input
                    type="text"
                    placeholder={
                      r.status === "PRESENT" ? "Optional note" : "Required reason"
                    }
                    value={r.leaveReason}
                    onChange={(e) =>
                      updateRow(r.employeeId, "leaveReason", e.target.value)
                    }
                    className="w-full max-w-xs rounded-lg border border-[#d4ddd3] px-2.5 py-1.5 text-xs"
                  />
                ),
              },
            ]}
            data={sheet}
            keyField="employeeId"
            isLoading={employeesQuery.isLoading}
            error={employeesQuery.error}
            onRetry={employeesQuery.refetch}
            emptyTitle="No employees loaded"
            emptyDescription="Employee roster from the backend will appear here for daily attendance marking."
          />
        </div>
      ) : (
        <DataTable
          columns={[
            { key: "date", label: "Date", render: (r) => formatDate(r.date) },
            { key: "employeeName", label: "Employee" },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { key: "leaveReason", label: "Leave / Notes", render: (r) => r.leaveReason || "—" },
          ]}
          data={historyRows}
          isLoading={historyQuery.isLoading}
          error={historyQuery.error}
          onRetry={historyQuery.refetch}
          pagination={
            historyQuery.meta || {
              page: historyQuery.params.page,
              pageSize: historyQuery.params.pageSize,
              total: historyRows.length,
            }
          }
          onPageChange={(page) => historyQuery.setParams({ page })}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { ShieldCheck } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { SearchBar } from "@/components/common/SearchBar";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormModal } from "@/components/dialogs/FormModal";
import { ApprovalPanel } from "@/components/common/ApprovalPanel";
import { formatDate, formatNumber } from "@/utils/formatters";

export default function StockVerificationPage() {
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { data, meta, params, setParams, isLoading, error, refetch } =
    useApiQuery((p) => poultryService.getVerifications(p), {
      page: 1,
      pageSize: 10,
      status: "PENDING",
      search: "",
    });

  const rows = Array.isArray(data) ? data : data?.items || [];

  const handleApprove = async (item, remarks) => {
    setSubmitting(true);
    try {
      await poultryService.approveVerification(item.id, { remarks });
      toast.success("Entry approved and finalized in stock.");
      setSelectedEntry(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to approve verification entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (item, remarks) => {
    if (!remarks?.trim()) {
      toast.error("Please enter a rejection remark.");
      return;
    }
    setSubmitting(true);
    try {
      await poultryService.rejectVerification(item.id, { remarks });
      toast.info("Entry rejected. Stock remains unaffected.");
      setSelectedEntry(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to reject entry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Stock Verification Dashboard"
        subtitle="Review, approve, or reject supervisor submissions. Only approved records update finalized stock."
        badge={<StatusBadge status="APPROVED" label="Maker-Checker Control" />}
      />

      <FilterPanel
        onReset={() => setParams({ page: 1, status: "", search: "" })}
      >
        <SearchBar
          value={params.search}
          onChange={(search) => setParams({ search, page: 1 })}
          placeholder="Search supervisor, layer or batch..."
        />
        <div className="w-48">
          <FormSelect
            name="statusFilter"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value, page: 1 })}
            placeholder="All Verification Statuses"
            options={[
              { value: "PENDING", label: "Pending Review" },
              { value: "APPROVED", label: "Approved" },
              { value: "REJECTED", label: "Rejected" },
            ]}
          />
        </div>
      </FilterPanel>

      <DataTable
        columns={[
          { key: "entryType", label: "Entry Type" },
          { key: "supervisorName", label: "Supervisor" },
          { key: "date", label: "Date", render: (r) => formatDate(r.date || r.entryDate) },
          { key: "layerOrBatch", label: "Layer / Batch", render: (r) => r.layerOrBatch || `${r.layerName || ""} ${r.batchCode || ""}` },
          { key: "submittedQuantity", label: "Submitted Qty", align: "right", render: (r) => formatNumber(r.submittedQuantity) },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "PENDING"} /> },
          {
            key: "actions",
            label: "Review",
            align: "right",
            render: (r) => (
              <button
                type="button"
                onClick={() => setSelectedEntry(r)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532d] bg-[#ecfdf3] px-3 py-1.5 text-xs font-semibold text-[#14532d] hover:bg-[#dcfce7] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Review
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
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        title="Verify Submitted Stock Entry"
        subtitle="Approved entries are committed to finalized stock; rejected entries leave stock unchanged."
        size="md"
      >
        <ApprovalPanel
          item={selectedEntry}
          isSubmitting={submitting}
          onApprove={handleApprove}
          onReject={handleReject}
          history={selectedEntry?.history || []}
        />
      </FormModal>
    </div>
  );
}

"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Download, FileSpreadsheet } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { reportsService } from "@/services/reports.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { FilterPanel } from "@/components/common/FilterPanel";
import { FormSelect } from "@/components/forms/FormSelect";
import { formatCurrency, formatDate, formatWeight, toInputDate } from "@/utils/formatters";

const FEED_REPORT_TYPES = [
  { value: "feeder-usage", label: "Feeder Usage Report" },
  { value: "supplier-details", label: "Supplier Details" },
  { value: "purchases", label: "Purchases Report" },
  { value: "pending-payments", label: "Pending Supplier Payments" },
  { value: "stock-status", label: "Feed Stock Status" },
  { value: "daily-summary", label: "Daily Feed Summary" },
  { value: "supplier-ledger", label: "Supplier Ledger" },
];

export default function FeedReportsPage() {
  const [reportType, setReportType] = useState("feeder-usage");
  const [startDate, setStartDate] = useState(() =>
    toInputDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000))
  );
  const [endDate, setEndDate] = useState(() => toInputDate(new Date()));
  const [exporting, setExporting] = useState("");

  const { data, isLoading, error, refetch, setParams } = useApiQuery(
    (p) => feedService.getFeedReports(p),
    { type: reportType, startDate, endDate }
  );

  const rows = Array.isArray(data) ? data : data?.rows || data?.items || [];
  const dynamicColumns = Array.isArray(data?.columns) && data.columns.length > 0
    ? data.columns
    : [
        { key: "date", label: "Date", render: (r) => formatDate(r.date) },
        { key: "title", label: "Particulars", render: (r) => r.title || r.name || r.supplierName || r.materialName || "—" },
        { key: "quantity", label: "Quantity", align: "right", render: (r) => formatWeight(r.quantity) },
        { key: "amount", label: "Amount", align: "right", render: (r) => formatCurrency(r.amount) },
      ];

  const handleExport = async (format) => {
    setExporting(format);
    try {
      const blob = await reportsService.exportReport(`feed-${reportType}`, format, {
        startDate,
        endDate,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nsr-feed-${reportType}.${format === "excel" ? "xlsx" : "pdf"}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err?.message || `Failed to export ${format.toUpperCase()}.`);
    } finally {
      setExporting("");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Poultry Feed Reports"
        subtitle="Generate feeder usage, supplier, purchase, pending payment, stock, daily summary, and ledger reports."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              disabled={Boolean(exporting)}
              onClick={() => handleExport("pdf")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1c2420] hover:bg-[#f5f7f4] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export PDF
            </button>
            <button
              type="button"
              disabled={Boolean(exporting)}
              onClick={() => handleExport("excel")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Export Excel
            </button>
          </div>
        }
      />

      <FilterPanel
        onReset={() => {
          setReportType("feeder-usage");
          setParams({ type: "feeder-usage", startDate, endDate });
        }}
      >
        <div className="w-60">
          <FormSelect
            label="Report Type"
            name="reportType"
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value);
              setParams({ type: e.target.value, startDate, endDate });
            }}
            placeholder={null}
            options={FEED_REPORT_TYPES}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-[#d4ddd3] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-[#d4ddd3] px-3 py-2 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => setParams({ type: reportType, startDate, endDate })}
          className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Run Report
        </button>
      </FilterPanel>

      <DataTable
        columns={dynamicColumns}
        data={rows}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
      />
    </div>
  );
}

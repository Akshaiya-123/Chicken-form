"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Download, FileSpreadsheet } from "lucide-react";
import { reportsService } from "@/services/reports.service";
import { poultryService } from "@/services/poultry.service";
import { salesService } from "@/services/sales.service";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { FilterPanel } from "@/components/common/FilterPanel";
import { SummaryCard } from "@/components/common/SummaryCard";
import { FormSelect } from "@/components/forms/FormSelect";
import { formatCurrency, formatDate, formatNumber, toInputDate } from "@/utils/formatters";

const REPORT_TYPES = [
  { value: "daily-operations", label: "Daily Operations Report" },
  { value: "mortality", label: "Mortality Report" },
  { value: "egg-production", label: "Egg Production Report" },
  { value: "stock", label: "Egg & Farm Stock Report" },
  { value: "sales", label: "Sales Report" },
  { value: "outstanding", label: "Customer Outstanding Report" },
  { value: "vaccine", label: "Vaccine Report" },
  { value: "expense", label: "Expense Report" },
  { value: "batch-pnl", label: "Batch-wise Profit & Loss" },
  { value: "purchase", label: "Feed Purchase Report" },
  { value: "feed-usage", label: "Feed Usage Report" },
  { value: "supplier-ledger", label: "Supplier Ledger" },
];

export default function UnifiedReportsPage() {
  const [reportType, setReportType] = useState("daily-operations");
  const [filters, setFilters] = useState(() => ({
    startDate: toInputDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)),
    endDate: toInputDate(new Date()),
    batchId: "",
    layerId: "",
    customerId: "",
    supplierId: "",
    salesType: "",
  }));
  const [exporting, setExporting] = useState("");

  const { data, isLoading, error, refetch, setParams } = useApiQuery(
    (p) => reportsService.getReport(p.reportType, p.filters),
    { reportType, filters }
  );

  const layersQuery = useApiQuery(() => poultryService.getLayerBuildings({ pageSize: 100 }));
  const batchesQuery = useApiQuery(() => poultryService.getLayers({ pageSize: 100 }));
  const customersQuery = useApiQuery(() => salesService.getCustomers({ pageSize: 200 }));
  const suppliersQuery = useApiQuery(() => feedService.getSuppliers({ pageSize: 200 }));

  const layers = Array.isArray(layersQuery.data)
    ? layersQuery.data
    : layersQuery.data?.items || [];
  const batches = Array.isArray(batchesQuery.data)
    ? batchesQuery.data
    : batchesQuery.data?.items || [];
  const customers = Array.isArray(customersQuery.data)
    ? customersQuery.data
    : customersQuery.data?.items || [];
  const suppliers = Array.isArray(suppliersQuery.data)
    ? suppliersQuery.data
    : suppliersQuery.data?.items || [];

  const rows = Array.isArray(data) ? data : data?.rows || data?.items || [];
  const totals = data?.totals || {};
  const columns =
    Array.isArray(data?.columns) && data.columns.length > 0
      ? data.columns
      : [
          { key: "date", label: "Date", render: (r) => formatDate(r.date) },
          {
            key: "reference",
            label: "Reference / Batch / Party",
            render: (r) =>
              r.reference || r.batchCode || r.customerName || r.supplierName || r.description || "—",
          },
          { key: "category", label: "Category / Type", render: (r) => r.category || r.type || "—" },
          {
            key: "quantity",
            label: "Quantity",
            align: "right",
            render: (r) => formatNumber(r.quantity ?? r.count ?? 0),
          },
          {
            key: "amount",
            label: "Amount",
            align: "right",
            render: (r) => formatCurrency(r.amount ?? r.totalAmount ?? 0),
          },
        ];

  const runReport = (nextType = reportType, nextFilters = filters) => {
    setParams({ reportType: nextType, filters: nextFilters });
  };

  const resetAll = () => {
    const clean = {
      startDate: toInputDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)),
      endDate: toInputDate(new Date()),
      batchId: "",
      layerId: "",
      customerId: "",
      supplierId: "",
      salesType: "",
    };
    setFilters(clean);
    runReport(reportType, clean);
  };

  const handleExport = async (format) => {
    setExporting(format);
    try {
      const blob = await reportsService.exportReport(reportType, format, filters);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nsr-${reportType}-report.${format === "excel" ? "xlsx" : "pdf"}`;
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
        title="Enterprise Reports"
        subtitle="Comprehensive operational, mortality, egg production, stock, sales, P&L, purchase, and ledger reports."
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

      <FilterPanel onReset={resetAll}>
        <div className="w-60">
          <FormSelect
            label="Report Type"
            name="reportType"
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value);
              runReport(e.target.value, filters);
            }}
            placeholder={null}
            options={REPORT_TYPES}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
            className="rounded-lg border border-[#d4ddd3] px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
            className="rounded-lg border border-[#d4ddd3] px-3 py-2 text-xs"
          />
        </div>
        <div className="w-40">
          <FormSelect
            label="Layer"
            name="layerId"
            value={filters.layerId}
            onChange={(e) => setFilters((f) => ({ ...f, layerId: e.target.value }))}
            placeholder="All Layers"
            options={layers.map((l) => ({ value: String(l.id), label: l.name }))}
          />
        </div>
        <div className="w-40">
          <FormSelect
            label="Batch"
            name="batchId"
            value={filters.batchId}
            onChange={(e) => setFilters((f) => ({ ...f, batchId: e.target.value }))}
            placeholder="All Batches"
            options={batches.map((b) => ({ value: String(b.id), label: b.batchCode }))}
          />
        </div>
        <div className="w-44">
          <FormSelect
            label="Customer"
            name="customerId"
            value={filters.customerId}
            onChange={(e) => setFilters((f) => ({ ...f, customerId: e.target.value }))}
            placeholder="All Customers"
            options={customers.map((c) => ({ value: String(c.id), label: c.name }))}
          />
        </div>
        <div className="w-44">
          <FormSelect
            label="Supplier"
            name="supplierId"
            value={filters.supplierId}
            onChange={(e) => setFilters((f) => ({ ...f, supplierId: e.target.value }))}
            placeholder="All Suppliers"
            options={suppliers.map((s) => ({ value: String(s.id), label: s.name }))}
          />
        </div>
        <div className="w-40">
          <FormSelect
            label="Sales Type"
            name="salesType"
            value={filters.salesType}
            onChange={(e) => setFilters((f) => ({ ...f, salesType: e.target.value }))}
            placeholder="All Channels"
            options={[
              { value: "MANDAL", label: "Mandal Sales" },
              { value: "DIRECT", label: "Direct Sales" },
            ]}
          />
        </div>
        <button
          type="button"
          onClick={() => runReport()}
          className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          Apply Filters
        </button>
      </FilterPanel>

      {Object.keys(totals).length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Object.entries(totals).map(([key, val]) => (
            <SummaryCard
              key={key}
              title={key.replace(/([A-Z])/g, " $1")}
              value={typeof val === "number" ? formatNumber(val) : String(val)}
            />
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        data={rows}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
      />
    </div>
  );
}

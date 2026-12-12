"use client";

import { useState } from "react";
import { Boxes, CheckCircle2, Egg, PackagePlus, RotateCcw, ShoppingCart } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { SummaryCard } from "@/components/common/SummaryCard";
import { DataTable } from "@/components/tables/DataTable";
import { FilterPanel } from "@/components/common/FilterPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate, formatNumber, toInputDate } from "@/utils/formatters";

export default function EggStockPage() {
  const [date, setDate] = useState(toInputDate(new Date()));
  const [activeTab, setActiveTab] = useState("daily");

  const stockQuery = useApiQuery((p) => poultryService.getEggStock(p), { date });
  const movementsQuery = useApiQuery(
    (p) => poultryService.getEggStockMovements(p),
    { page: 1, pageSize: 15, date }
  );

  const summary = stockQuery.data?.summary || stockQuery.data || {};
  const categoryBreakdown = stockQuery.data?.categories || [];
  const stockHistory = stockQuery.data?.history || [];
  const movements = Array.isArray(movementsQuery.data)
    ? movementsQuery.data
    : movementsQuery.data?.items || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Egg Stock Management"
        subtitle="Authoritative egg stock ledger. Previous day's closing stock automatically carries forward as today's opening stock."
        badge={<StatusBadge status="APPROVED" label="Verified Stock Only" />}
      />

      <FilterPanel
        onReset={() => {
          const today = toInputDate(new Date());
          setDate(today);
          stockQuery.setParams({ date: today });
          movementsQuery.setParams({ date: today, page: 1 });
        }}
      >
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            Stock Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              stockQuery.setParams({ date: e.target.value });
              movementsQuery.setParams({ date: e.target.value, page: 1 });
            }}
            className="rounded-lg border border-[#d4ddd3] bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </FilterPanel>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard
          title="Opening Stock"
          value={formatNumber(summary.openingStock)}
          subtitle="Prev day's closing stock"
          icon={Boxes}
          isLoading={stockQuery.isLoading}
        />
        <SummaryCard
          title="Approved Production"
          value={formatNumber(summary.productionCount)}
          subtitle="Verified layer yield"
          icon={Egg}
          isLoading={stockQuery.isLoading}
        />
        <SummaryCard
          title="Sales Dispatched"
          value={formatNumber(summary.salesCount)}
          subtitle="Mandal + Direct bills"
          icon={ShoppingCart}
          tone="amber"
          isLoading={stockQuery.isLoading}
        />
        <SummaryCard
          title="Verified Returns"
          value={formatNumber(summary.returnsCount)}
          subtitle="Approved return additions"
          icon={RotateCcw}
          tone="slate"
          isLoading={stockQuery.isLoading}
        />
        <SummaryCard
          title="Closing Stock"
          value={`${formatNumber(summary.closingStock)} eggs`}
          subtitle={`${formatNumber(summary.trayCount)} trays`}
          icon={CheckCircle2}
          tone="green"
          isLoading={stockQuery.isLoading}
        />
      </div>

      {/* Category-wise Stock */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#1c2420]">
          Egg Category-wise Stock Breakdown
        </h2>
        <DataTable
          columns={[
            { key: "category", label: "Egg Category" },
            { key: "openingStock", label: "Opening", align: "right", render: (r) => formatNumber(r.openingStock) },
            { key: "production", label: "Production", align: "right", render: (r) => formatNumber(r.production) },
            { key: "sales", label: "Sales", align: "right", render: (r) => formatNumber(r.sales) },
            { key: "returns", label: "Returns", align: "right", render: (r) => formatNumber(r.returns) },
            {
              key: "closingEggs",
              label: "Closing (Eggs)",
              align: "right",
              render: (r) => (
                <span className="font-bold text-[#14532d]">
                  {formatNumber(r.closingEggs)}
                </span>
              ),
            },
            {
              key: "closingTrays",
              label: "Trays",
              align: "right",
              render: (r) => formatNumber(r.closingTrays),
            },
          ]}
          data={categoryBreakdown}
          isLoading={stockQuery.isLoading}
          error={stockQuery.error}
          onRetry={stockQuery.refetch}
          emptyTitle="No category breakdown available"
          emptyDescription="Verified egg stock per category for the selected date will appear here."
        />
      </div>

      {/* History & Movements Tabs */}
      <div className="space-y-3">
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
            Daily Stock History
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("movements")}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
              activeTab === "movements"
                ? "border-[#14532d] text-[#14532d]"
                : "border-transparent text-[#5c6b61]"
            }`}
          >
            Stock Movement Ledger
          </button>
        </div>

        {activeTab === "daily" ? (
          <DataTable
            columns={[
              { key: "date", label: "Date", render: (r) => formatDate(r.date) },
              { key: "openingStock", label: "Opening", align: "right", render: (r) => formatNumber(r.openingStock) },
              { key: "production", label: "Production", align: "right", render: (r) => formatNumber(r.production) },
              { key: "sales", label: "Sales", align: "right", render: (r) => formatNumber(r.sales) },
              { key: "returns", label: "Returns", align: "right", render: (r) => formatNumber(r.returns) },
              { key: "closingStock", label: "Closing Stock", align: "right", render: (r) => formatNumber(r.closingStock) },
              { key: "trayCount", label: "Trays", align: "right", render: (r) => formatNumber(r.trayCount) },
            ]}
            data={stockHistory}
            isLoading={stockQuery.isLoading}
          />
        ) : (
          <DataTable
            columns={[
              { key: "date", label: "Date", render: (r) => formatDate(r.date || r.createdAt) },
              { key: "movementType", label: "Movement Type" },
              { key: "eggCategory", label: "Category" },
              { key: "quantity", label: "Quantity", align: "right", render: (r) => formatNumber(r.quantity) },
              { key: "reference", label: "Reference" },
              { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "APPROVED"} /> },
            ]}
            data={movements}
            isLoading={movementsQuery.isLoading}
            error={movementsQuery.error}
            onRetry={movementsQuery.refetch}
            pagination={
              movementsQuery.meta || {
                page: movementsQuery.params.page,
                pageSize: movementsQuery.params.pageSize,
                total: movements.length,
              }
            }
            onPageChange={(page) => movementsQuery.setParams({ page })}
          />
        )}
      </div>
    </div>
  );
}

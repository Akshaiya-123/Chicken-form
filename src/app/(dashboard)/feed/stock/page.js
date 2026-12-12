"use client";

import { useState } from "react";
import { PackageCheck, Wheat } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { SummaryCard } from "@/components/common/SummaryCard";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate, formatWeight } from "@/utils/formatters";

export default function FeedStockPage() {
  const [activeTab, setActiveTab] = useState("raw"); // 'raw' | 'finished' | 'movements'

  const stockQuery = useApiQuery(() => feedService.getFeedStock());
  const movementsQuery = useApiQuery((p) => feedService.getFeedStockMovements(p), {
    page: 1,
    pageSize: 15,
  });

  const rawMaterials = stockQuery.data?.rawMaterials || [];
  const finishedFeeds = stockQuery.data?.finishedFeeds || [];
  const summary = stockQuery.data?.summary || {};
  const movements = Array.isArray(movementsQuery.data)
    ? movementsQuery.data
    : movementsQuery.data?.items || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feed Stock"
        subtitle="Track approved raw material inventory, finished feed stock, purchase additions, production deductions, and adjustments."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Raw Material Stock"
          value={formatWeight(summary.totalRawMaterialKg)}
          icon={Wheat}
          isLoading={stockQuery.isLoading}
        />
        <SummaryCard
          title="Total Finished Feed"
          value={formatWeight(summary.totalFinishedFeedKg)}
          icon={PackageCheck}
          isLoading={stockQuery.isLoading}
        />
      </div>

      <div className="flex gap-2 border-b border-[#e2e8e1]">
        <button
          type="button"
          onClick={() => setActiveTab("raw")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "raw"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Raw Material Stock ({rawMaterials.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("finished")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "finished"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          Finished Feed Stock ({finishedFeeds.length})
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
          Stock Movement &amp; History
        </button>
      </div>

      {activeTab === "raw" && (
        <DataTable
          columns={[
            { key: "name", label: "Raw Material" },
            { key: "category", label: "Category" },
            { key: "availableStock", label: "Available Stock", align: "right", render: (r) => formatWeight(r.availableStock, r.unit || "kg") },
            { key: "reorderLevel", label: "Reorder Level", align: "right", render: (r) => formatWeight(r.reorderLevel, r.unit || "kg") },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
          ]}
          data={rawMaterials}
          isLoading={stockQuery.isLoading}
          error={stockQuery.error}
          onRetry={stockQuery.refetch}
        />
      )}

      {activeTab === "finished" && (
        <DataTable
          columns={[
            { key: "formulaName", label: "Feed Type / Formula" },
            { key: "availableStock", label: "Available Stock", align: "right", render: (r) => formatWeight(r.availableStock, "kg") },
            { key: "lastProducedDate", label: "Last Produced", render: (r) => formatDate(r.lastProducedDate) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
          ]}
          data={finishedFeeds}
          isLoading={stockQuery.isLoading}
          error={stockQuery.error}
          onRetry={stockQuery.refetch}
        />
      )}

      {activeTab === "movements" && (
        <DataTable
          columns={[
            { key: "date", label: "Date", render: (r) => formatDate(r.date || r.createdAt) },
            { key: "movementType", label: "Type (Purchase / Production / Adj)" },
            { key: "itemName", label: "Item" },
            { key: "quantityChange", label: "Qty Change", align: "right", render: (r) => formatWeight(r.quantityChange) },
            { key: "reference", label: "Reference" },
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
  );
}

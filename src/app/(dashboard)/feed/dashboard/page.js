"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Building2,
  CreditCard,
  Factory,
  PackageCheck,
  RefreshCw,
  ShoppingCart,
  Wallet,
  Wheat,
} from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { SummaryCard } from "@/components/common/SummaryCard";
import { ChartCard } from "@/components/charts/ChartCard";
import { ErrorState } from "@/components/common/ErrorState";
import { formatCurrency, formatNumber, formatWeight } from "@/utils/formatters";

export default function FeedDashboardPage() {
  const { data, isLoading, error, refetch } = useApiQuery(() =>
    feedService.getDashboard()
  );

  const kpis = data?.kpis || data?.summary || {};
  const productionSeries = data?.productionTrends || [];
  const purchaseSeries = data?.purchaseTrends || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Poultry Feed Dashboard"
        subtitle="Overview of raw material stock, finished feed inventory, procurement, production, and supplier payables."
        actions={
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1c2420] hover:bg-[#f5f7f4] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        }
      />

      {error && !data ? (
        <ErrorState
          title="Feed dashboard unavailable"
          message={error}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SummaryCard
              title="Total Raw Material Stock"
              value={formatWeight(kpis.totalRawMaterialStock, "kg")}
              subtitle="Approved inventory"
              icon={Wheat}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Finished Feed Stock"
              value={formatWeight(kpis.finishedFeedStock, "kg")}
              subtitle="Ready for layer sheds"
              icon={PackageCheck}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Total Purchases"
              value={formatCurrency(kpis.totalPurchases)}
              subtitle="Approved purchase bills"
              icon={ShoppingCart}
              tone="slate"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Total Suppliers"
              value={formatNumber(kpis.totalSuppliers)}
              subtitle="Active feed vendors"
              icon={Building2}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Production Summary"
              value={formatWeight(kpis.totalProduction, "kg")}
              subtitle="Batches produced"
              icon={Factory}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Pending Supplier Payments"
              value={formatCurrency(kpis.pendingSupplierPayments)}
              subtitle="Outstanding payables"
              icon={CreditCard}
              tone="amber"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Feed Mill Expenses"
              value={formatCurrency(kpis.totalExpenses)}
              subtitle="Procurement & milling"
              icon={Wallet}
              tone="slate"
              isLoading={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Feed Production Output"
              subtitle="Raw materials consumed vs finished feed produced"
              isLoading={isLoading}
              isEmpty={productionSeries.length === 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productionSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="consumedKg" name="Raw Material (kg)" fill="#84cc16" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="producedKg" name="Finished Feed (kg)" fill="#14532d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Raw Material Purchases"
              subtitle="Approved vs pending quality value"
              isLoading={isLoading}
              isEmpty={purchaseSeries.length === 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={purchaseSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="approvedAmount" name="Approved Purchases" fill="#15803d" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rejectedAmount" name="Rejected / Rebate" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}

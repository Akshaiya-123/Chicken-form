"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Bird,
  Boxes,
  Egg,
  IndianRupee,
  RefreshCw,
  Sprout,
  TrendingUp,
  Wallet,
  Warehouse,
} from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { SummaryCard } from "@/components/common/SummaryCard";
import { FilterPanel } from "@/components/common/FilterPanel";
import { ChartCard } from "@/components/charts/ChartCard";
import { ErrorState } from "@/components/common/ErrorState";
import { formatCurrency, formatNumber, toInputDate } from "@/utils/formatters";

export default function FarmDashboardPage() {
  const [filters, setFilters] = useState(() => ({
    startDate: toInputDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)),
    endDate: toInputDate(new Date()),
    batchId: "",
  }));

  const { data, isLoading, error, refetch, setParams } = useApiQuery(
    (p) => poultryService.getDashboard(p),
    filters
  );

  const kpis = data?.kpis || data?.summary || {};
  const eggTrends = data?.eggProductionTrends || [];
  const mortalityTrends = data?.mortalityTrends || [];
  const salesTrends = data?.salesTrends || [];
  const stockTrends = data?.stockTrends || [];
  const batchPerformance = data?.batchPerformance || [];

  const applyFilters = () => {
    setParams(filters);
  };

  const resetFilters = () => {
    const defaults = {
      startDate: toInputDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)),
      endDate: toInputDate(new Date()),
      batchId: "",
    };
    setFilters(defaults);
    setParams(defaults);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Poultry Farm Dashboard"
        subtitle="Live operational overview across chick, grower, layer, egg stock, sales, and expense modules."
        actions={
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#d4ddd3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1c2420] hover:bg-[#f5f7f4] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        }
      />

      <FilterPanel onReset={resetFilters}>
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            From Date
          </label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters((f) => ({ ...f, startDate: e.target.value }))
            }
            className="rounded-lg border border-[#d4ddd3] px-3 py-1.5 text-xs text-[#1c2420]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase text-[#5c6b61] mb-1">
            To Date
          </label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters((f) => ({ ...f, endDate: e.target.value }))
            }
            className="rounded-lg border border-[#d4ddd3] px-3 py-1.5 text-xs text-[#1c2420]"
          />
        </div>
        <button
          type="button"
          onClick={applyFilters}
          className="rounded-lg bg-[#14532d] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
        >
          Apply Range
        </button>
      </FilterPanel>

      {error && !data ? (
        <ErrorState
          title="Dashboard metrics unavailable"
          message={error}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {/* 9 Required KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <SummaryCard
              title="Total Chicks"
              value={formatNumber(kpis.totalChicks)}
              subtitle="Active chick batches"
              icon={Bird}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Total Grower Chickens"
              value={formatNumber(kpis.totalGrowers)}
              subtitle="Hens & cocks in grower stage"
              icon={Sprout}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Total Layer Hens"
              value={formatNumber(kpis.totalLayers)}
              subtitle="Across active layer sheds"
              icon={Warehouse}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Daily Mortality"
              value={formatNumber(kpis.dailyMortality)}
              subtitle="Recorded for selected date"
              icon={AlertTriangle}
              tone="red"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Daily Egg Production"
              value={formatNumber(kpis.dailyEggProduction)}
              subtitle="Verified + pending count"
              icon={Egg}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Total Egg Stock"
              value={formatNumber(kpis.totalEggStock)}
              subtitle={
                kpis.totalEggTrays !== undefined
                  ? `${formatNumber(kpis.totalEggTrays)} trays available`
                  : "Approved closing stock"
              }
              icon={Boxes}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Today's Sales"
              value={formatCurrency(kpis.todaysSales)}
              subtitle="Mandal + Direct billing"
              icon={TrendingUp}
              tone="green"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Pending Payments"
              value={formatCurrency(kpis.pendingPayments)}
              subtitle="Customer receivables"
              icon={IndianRupee}
              tone="amber"
              isLoading={isLoading}
            />
            <SummaryCard
              title="Total Expenses"
              value={formatCurrency(kpis.totalExpenses)}
              subtitle="Farm, trip & vaccine costs"
              icon={Wallet}
              tone="slate"
              isLoading={isLoading}
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ChartCard
              title="Egg Production Trends"
              subtitle="Single yolk, double yolk, cracked & rotten egg counts"
              isLoading={isLoading}
              isEmpty={eggTrends.length === 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={eggTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    type="monotone"
                    dataKey="totalEggs"
                    name="Total Eggs"
                    stroke="#14532d"
                    fill="#bbf7d0"
                  />
                  <Area
                    type="monotone"
                    dataKey="singleYolk"
                    name="Single Yolk"
                    stroke="#2e7d32"
                    fill="#dcfce7"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Daily Mortality Trends"
              subtitle="Chick, grower & layer mortality breakdown"
              isLoading={isLoading}
              isEmpty={mortalityTrends.length === 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mortalityTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="chicks"
                    name="Chicks"
                    stroke="#d97706"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="growers"
                    name="Growers"
                    stroke="#0284c7"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="layers"
                    name="Layers"
                    stroke="#dc2626"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Sales Trends"
              subtitle="Mandal sales vs Direct customer sales revenue"
              isLoading={isLoading}
              isEmpty={salesTrends.length === 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="mandalSales"
                    name="Mandal Sales"
                    fill="#14532d"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="directSales"
                    name="Direct Sales"
                    fill="#4ade80"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Stock Trends"
              subtitle="Approved closing egg stock over time"
              isLoading={isLoading}
              isEmpty={stockTrends.length === 0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stockTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    type="monotone"
                    dataKey="closingStock"
                    name="Closing Stock"
                    stroke="#15803d"
                    fill="#d1fae5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <ChartCard
            title="Batch-wise Performance"
            subtitle="Survival rate and egg yield by active batch"
            isLoading={isLoading}
            isEmpty={batchPerformance.length === 0}
            heightClass="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batchPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e1" />
                <XAxis dataKey="batchName" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="remainingCount"
                  name="Remaining Birds"
                  fill="#14532d"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="eggsProduced"
                  name="Eggs Produced"
                  fill="#22c55e"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </>
      )}
    </div>
  );
}

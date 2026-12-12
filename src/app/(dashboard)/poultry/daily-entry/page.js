"use client";

import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { poultryService } from "@/services/poultry.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatNumber, toInputDate } from "@/utils/formatters";

const EMPTY_ROW = () => ({
  key: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  layerId: "",
  batchId: "",
  mortalityCount: 0,
  feedQuantityKg: 0,
  vaccineName: "",
  vaccineDose: "",
  singleYolkEggs: 0,
  doubleYolkEggs: 0,
  crackedEggs: 0,
  rottenEggs: 0,
  remarks: "",
});

export default function AllLayerDailyEntryPage() {
  const [entryDate, setEntryDate] = useState(() => toInputDate(new Date()));
  const [customRows, setCustomRows] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const layersQuery = useApiQuery(() =>
    poultryService.getLayerBuildings({ pageSize: 100 })
  );
  const layerBatchesQuery = useApiQuery(() =>
    poultryService.getLayers({ status: "ACTIVE", pageSize: 100 })
  );

  const buildings = useMemo(
    () =>
      Array.isArray(layersQuery.data)
        ? layersQuery.data
        : layersQuery.data?.items || [],
    [layersQuery.data]
  );

  const activeBatches = useMemo(
    () =>
      Array.isArray(layerBatchesQuery.data)
        ? layerBatchesQuery.data
        : layerBatchesQuery.data?.items || [],
    [layerBatchesQuery.data]
  );

  const defaultRows = useMemo(() => {
    if (activeBatches.length === 0) {
      return [
        {
          key: "default-row-1",
          layerId: "",
          batchId: "",
          mortalityCount: 0,
          feedQuantityKg: 0,
          vaccineName: "",
          vaccineDose: "",
          singleYolkEggs: 0,
          doubleYolkEggs: 0,
          crackedEggs: 0,
          rottenEggs: 0,
          remarks: "",
        },
      ];
    }
    return activeBatches.map((b) => ({
      key: String(b.id),
      layerId: String(b.layerId || ""),
      batchId: String(b.id),
      mortalityCount: 0,
      feedQuantityKg: 0,
      vaccineName: "",
      vaccineDose: "",
      singleYolkEggs: 0,
      doubleYolkEggs: 0,
      crackedEggs: 0,
      rottenEggs: 0,
      remarks: "",
    }));
  }, [activeBatches]);

  const rows = customRows ?? defaultRows;

  const updateRow = (index, field, value) => {
    setCustomRows((prev) => {
      const base = prev ?? defaultRows;
      return base.map((r, idx) => (idx === index ? { ...r, [field]: value } : r));
    });
  };

  const addRow = () =>
    setCustomRows((prev) => [...(prev ?? defaultRows), EMPTY_ROW()]);

  const removeRow = (index) =>
    setCustomRows((prev) => {
      const base = prev ?? defaultRows;
      return base.length > 1 ? base.filter((_, i) => i !== index) : base;
    });

  const validateAndSubmit = async (e) => {
    e.preventDefault();
    if (!entryDate) {
      toast.error("Please select an entry date.");
      return;
    }

    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i];
      if (!r.layerId || !r.batchId) {
        toast.error(`Row ${i + 1}: Please select both Layer and Batch.`);
        return;
      }
      const nums = [
        r.mortalityCount,
        r.feedQuantityKg,
        r.singleYolkEggs,
        r.doubleYolkEggs,
        r.crackedEggs,
        r.rottenEggs,
      ];
      if (nums.some((n) => Number(n) < 0)) {
        toast.error(`Row ${i + 1}: Quantities cannot be negative.`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await poultryService.submitBulkDailyEntry({
        entryDate,
        entries: rows.map(({ key: _k, ...rest }) => ({
          ...rest,
          mortalityCount: Number(rest.mortalityCount || 0),
          feedQuantityKg: Number(rest.feedQuantityKg || 0),
          singleYolkEggs: Number(rest.singleYolkEggs || 0),
          doubleYolkEggs: Number(rest.doubleYolkEggs || 0),
          crackedEggs: Number(rest.crackedEggs || 0),
          rottenEggs: Number(rest.rottenEggs || 0),
        })),
      });
      toast.success(
        "All-layer daily entry submitted! Stock verification is pending approval."
      );
    } catch (err) {
      toast.error(err?.message || "Failed to submit consolidated daily entry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={validateAndSubmit} className="space-y-5">
      <PageHeader
        title="All-Layer Daily Entry"
        subtitle="Consolidated bulk entry for daily mortality, feed issued, vaccine injections, and egg production across all layers."
        badge={<StatusBadge status="PENDING_VERIFICATION" label="Requires Verifier Approval" />}
        actions={
          <div className="flex items-center gap-2.5">
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-xs font-medium text-[#1c2420]"
            />
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-xs font-semibold text-[#1c2420] hover:bg-[#f5f7f4] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isSubmitting ? "Submitting..." : "Submit All Layers"}
            </button>
          </div>
        }
      />

      <div className="overflow-hidden rounded-xl border border-[#e2e8e1] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-[1150px] w-full divide-y divide-[#e2e8e1] text-xs">
            <thead className="bg-[#f8faf7] text-[#4a5a50] uppercase">
              <tr>
                <th className="px-3 py-3 text-left">Layer</th>
                <th className="px-3 py-3 text-left">Batch</th>
                <th className="px-3 py-3 text-right">Mortality</th>
                <th className="px-3 py-3 text-right">Feed (kg)</th>
                <th className="px-3 py-3 text-left">Vaccine Name</th>
                <th className="px-3 py-3 text-left">Dose</th>
                <th className="px-3 py-3 text-right">Single Yolk</th>
                <th className="px-3 py-3 text-right">Double Yolk</th>
                <th className="px-3 py-3 text-right">Cracked</th>
                <th className="px-3 py-3 text-right">Rotten</th>
                <th className="px-3 py-3 text-right">Row Total</th>
                <th className="px-3 py-3 text-left">Remarks</th>
                <th className="px-3 py-3 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2ed]">
              {rows.map((row, idx) => {
                const rowEggTotal =
                  Number(row.singleYolkEggs || 0) +
                  Number(row.doubleYolkEggs || 0) +
                  Number(row.crackedEggs || 0) +
                  Number(row.rottenEggs || 0);

                return (
                  <tr key={row.key} className="hover:bg-[#fafcf9]">
                    <td className="p-2">
                      <select
                        value={row.layerId}
                        onChange={(e) => updateRow(idx, "layerId", e.target.value)}
                        className="w-32 rounded border border-[#d4ddd3] bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="">Layer...</option>
                        {buildings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">
                      <select
                        value={row.batchId}
                        onChange={(e) => updateRow(idx, "batchId", e.target.value)}
                        className="w-36 rounded border border-[#d4ddd3] bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="">Batch...</option>
                        {activeBatches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.batchCode}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={row.mortalityCount}
                        onChange={(e) => updateRow(idx, "mortalityCount", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        step="0.1"
                        value={row.feedQuantityKg}
                        onChange={(e) => updateRow(idx, "feedQuantityKg", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Optional"
                        value={row.vaccineName}
                        onChange={(e) => updateRow(idx, "vaccineName", e.target.value)}
                        className="w-28 rounded border border-[#d4ddd3] px-2 py-1.5"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Dose"
                        value={row.vaccineDose}
                        onChange={(e) => updateRow(idx, "vaccineDose", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={row.singleYolkEggs}
                        onChange={(e) => updateRow(idx, "singleYolkEggs", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={row.doubleYolkEggs}
                        onChange={(e) => updateRow(idx, "doubleYolkEggs", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={row.crackedEggs}
                        onChange={(e) => updateRow(idx, "crackedEggs", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5 text-right"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={row.rottenEggs}
                        onChange={(e) => updateRow(idx, "rottenEggs", e.target.value)}
                        className="w-20 rounded border border-[#d4ddd3] px-2 py-1.5 text-right"
                      />
                    </td>
                    <td className="p-2 text-right font-bold text-[#14532d] tabular-nums">
                      {formatNumber(rowEggTotal)}
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        placeholder="Notes..."
                        value={row.remarks}
                        onChange={(e) => updateRow(idx, "remarks", e.target.value)}
                        className="w-32 rounded border border-[#d4ddd3] px-2 py-1.5"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        className="rounded p-1 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Remove row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}

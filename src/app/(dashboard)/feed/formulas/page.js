"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Copy, History, Plus, Trash2 } from "lucide-react";
import { feedService } from "@/services/feed.service";
import { useApiQuery } from "@/hooks/useApiQuery";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/tables/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { FormModal } from "@/components/dialogs/FormModal";
import { formatDate, formatWeight, toInputDate } from "@/utils/formatters";

export default function FeedFormulaPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [historyFormula, setHistoryFormula] = useState(null);
  const [formulaName, setFormulaName] = useState("");
  const [effectiveDate, setEffectiveDate] = useState(toInputDate(new Date()));
  const [previousFormulaId, setPreviousFormulaId] = useState("");
  const [items, setItems] = useState([{ rawMaterialId: "", kgPerTonne: "" }]);
  const [submitting, setSubmitting] = useState(false);

  const formulasQuery = useApiQuery((p) => feedService.getFormulas(p), {
    page: 1,
    pageSize: 10,
  });
  const materialsQuery = useApiQuery(() =>
    feedService.getRawMaterials({ pageSize: 200 })
  );

  const rows = Array.isArray(formulasQuery.data)
    ? formulasQuery.data
    : formulasQuery.data?.items || [];
  const materials = Array.isArray(materialsQuery.data)
    ? materialsQuery.data
    : materialsQuery.data?.items || [];

  const totalKgPerTonne = items.reduce(
    (sum, it) => sum + Number(it.kgPerTonne || 0),
    0
  );

  const prefillFromFormula = (formulaId) => {
    setPreviousFormulaId(formulaId);
    const source = rows.find((f) => String(f.id) === String(formulaId));
    if (!source) return;
    if (!formulaName) setFormulaName(`${source.name} (Revised)`);
    if (Array.isArray(source.items) && source.items.length > 0) {
      setItems(
        source.items.map((it) => ({
          rawMaterialId: String(it.rawMaterialId),
          kgPerTonne: String(it.kgPerTonne),
        }))
      );
      toast.info(`Prefilled ratios from ${source.name}.`);
    }
  };

  const openCloneModal = (source) => {
    setFormulaName(`${source.name} v${(source.version || 1) + 1}`);
    setEffectiveDate(toInputDate(new Date()));
    setPreviousFormulaId(String(source.id));
    setItems(
      Array.isArray(source.items) && source.items.length > 0
        ? source.items.map((it) => ({
            rawMaterialId: String(it.rawMaterialId),
            kgPerTonne: String(it.kgPerTonne),
          }))
        : [{ rawMaterialId: "", kgPerTonne: "" }]
    );
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formulaName.trim() || !effectiveDate) {
      toast.error("Formula name and effective date are required.");
      return;
    }
    const validItems = items.filter(
      (i) => i.rawMaterialId && Number(i.kgPerTonne) > 0
    );
    if (validItems.length === 0) {
      toast.error("Add at least one raw material with kg per tonne > 0.");
      return;
    }
    setSubmitting(true);
    try {
      await feedService.createFormula({
        name: formulaName,
        effectiveDate,
        previousFormulaId: previousFormulaId || undefined,
        items: validItems.map((i) => ({
          rawMaterialId: i.rawMaterialId,
          kgPerTonne: Number(i.kgPerTonne),
        })),
      });
      toast.success("Feed formula saved.");
      setModalOpen(false);
      formulasQuery.refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to save feed formula.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Feed Formula Management"
        subtitle="Define feed formulas in kg per tonne. Prefill ratios from previous formula versions for seamless revisions."
        actions={
          <button
            type="button"
            onClick={() => {
              setFormulaName("");
              setEffectiveDate(toInputDate(new Date()));
              setPreviousFormulaId("");
              setItems([{ rawMaterialId: "", kgPerTonne: "" }]);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Feed Formula
          </button>
        }
      />

      <DataTable
        columns={[
          { key: "name", label: "Formula Name" },
          { key: "version", label: "Version", render: (r) => `v${r.version || 1}` },
          { key: "effectiveDate", label: "Effective Date", render: (r) => formatDate(r.effectiveDate) },
          { key: "previousFormulaName", label: "Previous Formula Ref", render: (r) => r.previousFormulaName || "—" },
          { key: "totalQuantity", label: "Total / Tonne", align: "right", render: (r) => formatWeight(r.totalQuantity ?? 1000, "kg") },
          { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "ACTIVE"} /> },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            render: (r) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openCloneModal(r)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#bbf7d0] bg-[#ecfdf3] px-2.5 py-1 text-xs font-medium text-[#14532d] cursor-pointer"
                  title="Prefill & Create New Version"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Revise
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFormula(r)}
                  className="rounded-md border border-[#d4ddd3] p-1.5 text-[#4a5a50] cursor-pointer"
                  title="Version History"
                >
                  <History className="h-3.5 w-3.5" />
                </button>
              </div>
            ),
          },
        ]}
        data={rows}
        isLoading={formulasQuery.isLoading}
        error={formulasQuery.error}
        onRetry={formulasQuery.refetch}
      />

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create / Revise Feed Formula"
        subtitle="Specify raw material quantities in kg per 1 tonne (1,000 kg) batch."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Formula Name *
              </label>
              <input
                type="text"
                value={formulaName}
                onChange={(e) => setFormulaName(e.target.value)}
                placeholder="e.g. Layer Phase 1 Mash"
                className="w-full rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Effective Date *
              </label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Prefill From Previous
              </label>
              <select
                value={previousFormulaId}
                onChange={(e) => prefillFromFormula(e.target.value)}
                className="w-full rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-sm"
              >
                <option value="">Start blank...</option>
                {rows.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} (v{f.version || 1})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-[#5c6b61]">
                Formula Ingredients (kg / tonne)
              </span>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) => [...prev, { rawMaterialId: "", kgPerTonne: "" }])
                }
                className="text-xs font-semibold text-[#14532d] hover:underline cursor-pointer"
              >
                + Add Ingredient
              </button>
            </div>

            {items.map((it, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <select
                  value={it.rawMaterialId}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, rawMaterialId: e.target.value } : row
                      )
                    )
                  }
                  className="flex-1 rounded-lg border border-[#d4ddd3] bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select raw material...</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="kg/tonne"
                  value={it.kgPerTonne}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, kgPerTonne: e.target.value } : row
                      )
                    )
                  }
                  className="w-36 rounded-lg border border-[#d4ddd3] px-3 py-2 text-sm text-right"
                />
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                    )
                  }
                  className="rounded p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[#bbf7d0] bg-[#ecfdf3] px-4 py-2.5 flex justify-between text-xs">
            <span className="font-medium text-[#14532d]">Total Formula Weight / Tonne</span>
            <strong className="text-[#14532d]">{formatWeight(totalKgPerTonne, "kg")}</strong>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {submitting ? "Saving..." : "Save Formula"}
            </button>
          </div>
        </form>
      </FormModal>

      <FormModal
        open={Boolean(historyFormula)}
        onClose={() => setHistoryFormula(null)}
        title={`Version History – ${historyFormula?.name || ""}`}
      >
        <DataTable
          columns={[
            { key: "version", label: "Version", render: (r) => `v${r.version}` },
            { key: "effectiveDate", label: "Effective Date", render: (r) => formatDate(r.effectiveDate) },
            { key: "totalQuantity", label: "Total kg/tonne", align: "right", render: (r) => formatWeight(r.totalQuantity) },
          ]}
          data={historyFormula?.versions || []}
          emptyTitle="No prior versions"
        />
      </FormModal>
    </div>
  );
}

"use client";

import { Printer } from "lucide-react";
import { formatCurrency, formatDate, formatNumber } from "@/utils/formatters";
import { StatusBadge } from "./StatusBadge";

export function InvoicePreview({ invoice }) {
  if (!invoice) return null;

  const items = Array.isArray(invoice.items)
    ? invoice.items
    : [
        {
          description: invoice.eggCategory || invoice.categoryLabel || "Eggs",
          quantity: invoice.quantity,
          trays: invoice.trayCount,
          unitRate: invoice.unitRate,
          amount: invoice.grossAmount ?? invoice.totalAmount,
        },
      ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#14532d] px-4 py-2 text-sm font-medium text-white hover:bg-[#166534] cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          Print Invoice
        </button>
      </div>

      <div className="rounded-xl border border-[#d4ddd3] bg-white p-6 text-[#1c2420]">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[#e2e8e1] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#14532d]">
              N.S.R POULTRY FARMS &amp; FEEDS
            </h2>
            <p className="text-xs text-[#5c6b61] mt-0.5">
              Sales Invoice / Receipt Statement
            </p>
          </div>
          <div className="text-left sm:text-right text-xs space-y-1">
            <p className="font-semibold text-sm text-[#1c2420]">
              Bill #{invoice.billNumber || invoice.invoiceNumber || invoice.id}
            </p>
            <p className="text-[#5c6b61]">
              Date: {formatDate(invoice.billDate || invoice.saleDate || invoice.createdAt)}
            </p>
            <StatusBadge status={invoice.paymentStatus || invoice.status || "PENDING"} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 text-xs border-b border-[#e2e8e1]">
          <div>
            <p className="font-semibold uppercase tracking-wider text-[#64746b]">
              Billed To
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1c2420]">
              {invoice.customerName || "—"}
            </p>
            {invoice.mandalName && (
              <p className="text-[#5c6b61]">Mandal: {invoice.mandalName}</p>
            )}
            {invoice.customerPhone && (
              <p className="text-[#5c6b61]">Phone: {invoice.customerPhone}</p>
            )}
            {invoice.customerGst && (
              <p className="text-[#5c6b61]">GSTIN: {invoice.customerGst}</p>
            )}
          </div>
          <div className="sm:text-right">
            <p className="font-semibold uppercase tracking-wider text-[#64746b]">
              Payment Details
            </p>
            <p className="mt-1 text-[#1c2420]">
              Method: {invoice.paymentMethod || "—"}
            </p>
            <p className="text-[#5c6b61]">
              Channel: {invoice.salesChannel || invoice.saleType || "Sales"}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto py-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2e8e1] text-[#5c6b61] uppercase">
                <th className="py-2">Item / Egg Category</th>
                <th className="py-2 text-right">Qty (Eggs)</th>
                <th className="py-2 text-right">Trays</th>
                <th className="py-2 text-right">Unit Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2ed]">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 font-medium">{item.description || item.eggCategory}</td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatNumber(item.quantity)}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatNumber(item.trays ?? item.trayCount)}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatCurrency(item.unitRate)}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums">
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#e2e8e1] pt-4 flex flex-col items-end space-y-1.5 text-xs">
          {Number(invoice.discountAmount) > 0 && (
            <div className="flex w-56 justify-between text-[#5c6b61]">
              <span>Authorized Discount</span>
              <span>- {formatCurrency(invoice.discountAmount)}</span>
            </div>
          )}
          <div className="flex w-56 justify-between text-sm font-bold text-[#1c2420]">
            <span>Total Amount</span>
            <span>{formatCurrency(invoice.totalAmount)}</span>
          </div>
          <div className="flex w-56 justify-between text-emerald-700 font-medium">
            <span>Paid Amount</span>
            <span>{formatCurrency(invoice.paidAmount)}</span>
          </div>
          <div className="flex w-56 justify-between text-amber-700 font-semibold border-t border-[#eef2ed] pt-1.5">
            <span>Pending Balance</span>
            <span>{formatCurrency(invoice.pendingAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

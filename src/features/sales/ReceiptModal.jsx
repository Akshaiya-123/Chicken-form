"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { salesService } from "@/services/sales.service";
import { PAYMENT_METHODS } from "@/constants/statuses";
import { FormModal } from "@/components/dialogs/FormModal";
import { FormInput } from "@/components/forms/FormInput";
import { FormSelect } from "@/components/forms/FormSelect";
import { FormTextarea } from "@/components/forms/FormTextarea";
import { DatePicker } from "@/components/forms/DatePicker";
import { formatCurrency, toInputDate } from "@/utils/formatters";

const receiptSchema = z.object({
  paymentDate: z.string().min(1, "Payment date is required"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  paymentMethod: z.string().min(1, "Select payment method"),
  referenceNumber: z.string().optional(),
  remarks: z.string().optional(),
});

export function ReceiptModal({ open, bill, onClose, onSuccess }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(receiptSchema),
    values: {
      paymentDate: toInputDate(new Date()),
      amount: bill?.pendingAmount ?? "",
      paymentMethod: "CASH",
      referenceNumber: "",
      remarks: "",
    },
  });

  const onSubmit = async (values) => {
    try {
      await salesService.recordReceipt({
        saleId: bill?.id,
        billNumber: bill?.billNumber,
        ...values,
      });
      toast.success("Receipt payment recorded.");
      onClose?.();
      onSuccess?.();
    } catch (err) {
      toast.error(err?.message || "Failed to record receipt.");
    }
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={`Record Payment Receipt – Bill #${bill?.billNumber || bill?.id || ""}`}
      subtitle={`Customer: ${bill?.customerName || "—"} | Pending Balance: ${formatCurrency(
        bill?.pendingAmount
      )}`}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="receipt-entry-form"
            disabled={isSubmitting}
            className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            {isSubmitting ? "Recording..." : "Save Receipt"}
          </button>
        </>
      }
    >
      <form
        id="receipt-entry-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <DatePicker
          label="Payment Date"
          name="paymentDate"
          required
          register={register}
          error={errors.paymentDate}
        />
        <FormInput
          label="Amount Paid"
          name="amount"
          type="number"
          step="0.01"
          required
          register={register}
          error={errors.amount}
        />
        <FormSelect
          label="Payment Method"
          name="paymentMethod"
          required
          register={register}
          error={errors.paymentMethod}
          options={PAYMENT_METHODS.filter((m) => m.value !== "CREDIT")}
        />
        <FormInput
          label="Reference / Transaction ID"
          name="referenceNumber"
          placeholder="UPI ref / cheque no."
          register={register}
        />
        <FormTextarea label="Remarks" name="remarks" register={register} />
      </form>
    </FormModal>
  );
}

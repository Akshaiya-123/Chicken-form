"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { authService } from "@/services/auth.service";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await authService.forgotPassword(values);
      setSubmitted(true);
      toast.success("Password reset instructions sent if the account exists.");
    } catch (err) {
      setServerError(err?.message || "Unable to process password reset request.");
    }
  };

  return (
    <div className="rounded-2xl border border-[#e2e8e1] bg-white p-7 sm:p-8 shadow-sm">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c6b61] hover:text-[#14532d] mb-5"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Sign In
      </Link>

      {submitted ? (
        <div className="text-center py-4 space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ecfdf3] text-[#14532d]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-[#1c2420]">Check your email</h2>
          <p className="text-sm text-[#5c6b61]">
            We sent a password reset link or token to your registered email
            address.
          </p>
          <div className="pt-2">
            <Link
              href="/reset-password"
              className="inline-block rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
            >
              Proceed to Reset Password
            </Link>
          </div>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-bold tracking-tight text-[#1c2420]">
            Forgot Password
          </h2>
          <p className="mt-1 text-sm text-[#5c6b61]">
            Enter your registered email address to receive reset instructions.
          </p>

          {serverError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#415046] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64746b]" />
                <input
                  type="email"
                  placeholder="name@nsrpoultry.com"
                  {...register("email")}
                  className="w-full rounded-lg border border-[#d4ddd3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#14532d] py-2.5 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}

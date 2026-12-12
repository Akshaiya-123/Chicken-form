"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { ArrowLeft, KeyRound } from "lucide-react";
import { authService } from "@/services/auth.service";

const schema = z
  .object({
    token: z.string().min(4, "Reset token is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      token: searchParams.get("token") || "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await authService.resetPassword({
        token: values.token,
        newPassword: values.password,
      });
      toast.success("Password reset successfully. Please sign in.");
      router.replace("/login");
    } catch (err) {
      setServerError(err?.message || "Failed to reset password.");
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

      <div className="flex items-center gap-2.5 mb-1">
        <KeyRound className="h-5 w-5 text-[#14532d]" />
        <h2 className="text-2xl font-bold tracking-tight text-[#1c2420]">
          Reset Password
        </h2>
      </div>
      <p className="text-sm text-[#5c6b61]">
        Enter your reset token and choose a new secure password.
      </p>

      {serverError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#415046] mb-1.5">
            Reset Token
          </label>
          <input
            type="text"
            placeholder="Paste reset token"
            {...register("token")}
            className="w-full rounded-lg border border-[#d4ddd3] bg-white px-3 py-2.5 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
          />
          {errors.token && (
            <p className="mt-1 text-xs text-red-600">{errors.token.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#415046] mb-1.5">
            New Password
          </label>
          <input
            type="password"
            placeholder="Minimum 6 characters"
            {...register("password")}
            className="w-full rounded-lg border border-[#d4ddd3] bg-white px-3 py-2.5 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#415046] mb-1.5">
            Confirm Password
          </label>
          <input
            type="password"
            placeholder="Re-enter password"
            {...register("confirmPassword")}
            className="w-full rounded-lg border border-[#d4ddd3] bg-white px-3 py-2.5 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-[#14532d] py-2.5 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Resetting..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-white animate-pulse" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}

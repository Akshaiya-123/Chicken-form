"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { Bird, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(4, "Password is required"),
});

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(searchParams.get("redirect") || "/dashboard");
    }
  }, [isAuthenticated, isLoading, router, searchParams]);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await login(values);
      toast.success("Signed in successfully.");
      const target = searchParams.get("redirect") || "/dashboard";
      router.replace(target);
    } catch (err) {
      setServerError(
        err?.message || "Invalid credentials or backend server unreachable."
      );
    }
  };

  return (
    <div className="rounded-2xl border border-[#e2e8e1] bg-white p-7 sm:p-8 shadow-sm">
      <div className="flex items-center gap-2.5 lg:hidden mb-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14532d] text-white">
          <Bird className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-[#14532d]">N.S.R POULTRY</p>
          <p className="text-[11px] text-[#5c6b61]">Farms &amp; Feeds ERP</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-[#1c2420]">
        Sign in to ERP
      </h2>
      <p className="mt-1 text-sm text-[#5c6b61]">
        Enter your credentials to access your authorized modules.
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
              autoComplete="email"
              placeholder="name@nsrpoultry.com"
              {...register("email")}
              className="w-full rounded-lg border border-[#d4ddd3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#415046]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#14532d] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64746b]" />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              {...register("password")}
              className="w-full rounded-lg border border-[#d4ddd3] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1c2420] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle password visibility"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746b] hover:text-[#1c2420] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full rounded-lg bg-[#14532d] py-2.5 text-sm font-semibold text-white hover:bg-[#166534] transition-colors disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-white animate-pulse" />}>
      <LoginForm />
    </Suspense>
  );
}

"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { KeyRound, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/auth.service";
import { PageHeader } from "@/components/common/PageHeader";
import { FormInput } from "@/components/forms/FormInput";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(4, "Current password required"),
    newPassword: z.string().min(6, "Minimum 6 characters"),
    confirmPassword: z.string().min(6, "Confirm new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function ProfileContent() {
  const searchParams = useSearchParams();
  const { user, refreshSession, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") === "password" ? "password" : "profile"
  );

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    values: {
      name: user?.name || user?.fullName || "",
      phone: user?.phone || "",
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleUpdateProfile = async (values) => {
    try {
      await authService.updateProfile(values);
      await refreshSession();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err?.message || "Failed to update profile.");
    }
  };

  const handleChangePassword = async (values) => {
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password changed successfully.");
      passwordForm.reset();
    } catch (err) {
      toast.error(err?.message || "Failed to change password.");
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <PageHeader
        title="My Profile & Security"
        subtitle="Manage your personal account details and password."
        actions={
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        }
      />

      <div className="flex gap-2 border-b border-[#e2e8e1]">
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "profile"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          <UserCircle className="h-4 w-4" />
          Profile Information
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("password")}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer ${
            activeTab === "password"
              ? "border-[#14532d] text-[#14532d]"
              : "border-transparent text-[#5c6b61]"
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Change Password
        </button>
      </div>

      {activeTab === "profile" ? (
        <form
          onSubmit={profileForm.handleSubmit(handleUpdateProfile)}
          className="rounded-xl border border-[#e2e8e1] bg-white p-6 space-y-4 shadow-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              name="name"
              required
              register={profileForm.register}
              error={profileForm.formState.errors.name}
            />
            <FormInput
              label="Phone Number"
              name="phone"
              register={profileForm.register}
            />
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Email Address
              </label>
              <input
                type="text"
                disabled
                value={user?.email || ""}
                className="w-full rounded-lg border border-[#d4ddd3] bg-stone-100 px-3 py-2 text-sm text-stone-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#415046] mb-1">
                Assigned Role
              </label>
              <input
                type="text"
                disabled
                value={user?.role?.name || user?.roleName || "—"}
                className="w-full rounded-lg border border-[#d4ddd3] bg-stone-100 px-3 py-2 text-sm text-stone-600"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={profileForm.formState.isSubmitting}
              className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={passwordForm.handleSubmit(handleChangePassword)}
          className="rounded-xl border border-[#e2e8e1] bg-white p-6 space-y-4 shadow-xs max-w-md"
        >
          <FormInput
            label="Current Password"
            name="currentPassword"
            type="password"
            required
            register={passwordForm.register}
            error={passwordForm.formState.errors.currentPassword}
          />
          <FormInput
            label="New Password"
            name="newPassword"
            type="password"
            required
            register={passwordForm.register}
            error={passwordForm.formState.errors.newPassword}
          />
          <FormInput
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            required
            register={passwordForm.register}
            error={passwordForm.formState.errors.confirmPassword}
          />
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={passwordForm.formState.isSubmitting}
              className="rounded-lg bg-[#14532d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl bg-white animate-pulse" />}>
      <ProfileContent />
    </Suspense>
  );
}

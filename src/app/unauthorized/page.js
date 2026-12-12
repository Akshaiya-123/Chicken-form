import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f7f4] p-6">
      <div className="max-w-md w-full rounded-2xl border border-[#e2e8e1] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#1c2420]">
          403 – Access Restricted
        </h1>
        <p className="mt-2 text-sm text-[#5c6b61]">
          Your account role does not have permission to view this screen. Contact
          your N.S.R Poultry administrator if you need access.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg bg-[#14532d] px-4 py-2 text-sm font-medium text-white hover:bg-[#166534]"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-[#d4ddd3] px-4 py-2 text-sm font-medium text-[#4a5a50] hover:bg-[#f5f7f4]"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}

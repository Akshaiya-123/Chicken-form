import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f7f4] p-6">
      <div className="max-w-md w-full rounded-2xl border border-[#e2e8e1] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ecfdf3] text-[#14532d]">
          <FileQuestion className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#1c2420]">
          404 – Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[#5c6b61]">
          The requested ERP module or record does not exist or may have moved.
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className="inline-block rounded-lg bg-[#14532d] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#166534]"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

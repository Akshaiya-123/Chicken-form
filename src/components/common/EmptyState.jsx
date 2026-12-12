"use client";

import { Inbox } from "lucide-react";

export function EmptyState({
  icon: Icon = Inbox,
  title = "No records found",
  description = "There are no entries matching your current criteria.",
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5cb] bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ecfdf3] text-[#14532d]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#1c2420]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#5c6b61]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

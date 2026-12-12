"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const LABEL_OVERRIDES = {
  dashboard: "Dashboard",
  poultry: "Poultry Farm",
  feed: "Poultry Feed",
  administration: "Administration",
  chicks: "Chick Management",
  growers: "Grower Management",
  transfer: "Grower-to-Layer Split",
  layers: "Layer Management",
  "egg-production": "Egg Production",
  "daily-entry": "All-Layer Daily Entry",
  "egg-stock": "Egg Stock",
  sales: "Sales & Receipts",
  mandals: "Mandal Management",
  "mandal-sales": "Mandal Sales",
  "direct-sales": "Direct Customer Sales",
  trips: "Trip Management",
  customers: "Customer Management",
  doctors: "Doctor Management",
  vaccines: "Vaccine Management",
  expenses: "Expense Management",
  attendance: "Attendance Management",
  "stock-verification": "Stock Verification",
  suppliers: "Supplier Management",
  "raw-materials": "Raw Material Master",
  medicines: "Medicine Master",
  purchases: "Purchase Management",
  "weighment-quality": "Weighment & Quality",
  "purchase-rejections": "Purchase Rejections",
  formulas: "Feed Formula",
  production: "Feed Production",
  stock: "Feed Stock",
  "supplier-payments": "Supplier Receipts",
  reports: "Reports",
  users: "User Management",
  roles: "Role Management",
  permissions: "Permissions",
  profile: "Profile",
  settings: "Settings",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 text-xs text-[#5c6b61] mb-4 flex-wrap no-print"
    >
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 hover:text-[#14532d]"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {segments.map((segment, index) => {
        const href = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;
        const label =
          LABEL_OVERRIDES[segment] ||
          segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

        return (
          <span key={href} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-[#94a396]" />
            {isLast ? (
              <span className="font-semibold text-[#1c2420]">{label}</span>
            ) : (
              <span className="text-[#5c6b61]">{label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

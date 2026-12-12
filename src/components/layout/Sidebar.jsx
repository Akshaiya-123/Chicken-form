"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Bird,
  Boxes,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  Egg,
  Factory,
  FileBarChart2,
  FileSpreadsheet,
  FlaskConical,
  Gauge,
  KeyRound,
  LayoutDashboard,
  Lock,
  MapPin,
  PackageCheck,
  Pill,
  Receipt,
  Scale,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  Stethoscope,
  Store,
  Syringe,
  Truck,
  UserCircle,
  UserCog,
  Users,
  Wallet,
  Warehouse,
  Wheat,
  X,
} from "lucide-react";
import { NAVIGATION_GROUPS } from "@/constants/navigation";
import { useAuth } from "@/context/AuthContext";

const ICON_MAP = {
  LayoutDashboard,
  Bird,
  Sprout,
  Warehouse,
  Egg,
  Boxes,
  Receipt,
  MapPin,
  ShoppingBag,
  Store,
  Truck,
  Users,
  Stethoscope,
  Syringe,
  Wallet,
  CalendarCheck,
  ShieldCheck,
  FileBarChart2,
  Gauge,
  Building2,
  Wheat,
  Pill,
  ShoppingCart,
  Scale,
  ClipboardCheck,
  AlertTriangle,
  FlaskConical,
  Factory,
  PackageCheck,
  CreditCard,
  FileSpreadsheet,
  UserCog,
  KeyRound,
  Lock,
  UserCircle,
  Settings,
};

export function Sidebar({ open, onClose }) {
  const pathname = usePathname();
  const { hasPermission } = useAuth();
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const visibleGroups = useMemo(() => {
    return NAVIGATION_GROUPS.map((group) => {
      const items = group.items
        .map((item) => {
          if (item.children) {
            const visibleChildren = item.children.filter((c) =>
              hasPermission(c.permission)
            );
            if (visibleChildren.length === 0 && !hasPermission(item.permission)) {
              return null;
            }
            return { ...item, children: visibleChildren };
          }
          return hasPermission(item.permission) ? item : null;
        })
        .filter(Boolean);

      return { ...group, items };
    }).filter((g) => g.items.length > 0);
  }, [hasPermission]);

  const toggleGroup = (id) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isHrefActive = (href) => {
    const cleanHref = href.split("?")[0];
    if (cleanHref === "/dashboard") return pathname === "/dashboard";
    return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
  };

  const content = (
    <div className="flex h-full flex-col bg-[#0f3d21] text-emerald-50">
      {/* Brand header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#22c55e]/20 border border-[#4ade80]/30 text-[#86efac]">
            <Bird className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-white">
              N.S.R POULTRY
            </p>
            <p className="truncate text-[10px] font-medium uppercase tracking-wider text-emerald-200/80">
              Farms &amp; Feeds ERP
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-emerald-200 hover:bg-white/10 lg:hidden cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {visibleGroups.map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.id]);
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200/75 hover:text-white cursor-pointer"
              >
                <span>{group.title}</span>
                {isCollapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                    const active = isHrefActive(item.href);

                    if (item.children && item.children.length > 0) {
                      const childActive = item.children.some((c) =>
                        isHrefActive(c.href)
                      );
                      return (
                        <li key={item.label} className="space-y-0.5">
                          <Link
                            href={item.href}
                            onClick={onClose}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                              childActive
                                ? "bg-white/15 text-white"
                                : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-emerald-300" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                          <ul className="ml-6 space-y-0.5 border-l border-white/15 pl-2.5">
                            {item.children.map((child) => {
                              const subActive = pathname === child.href;
                              return (
                                <li key={child.href}>
                                  <Link
                                    href={child.href}
                                    onClick={onClose}
                                    className={`block rounded-md px-2 py-1.5 text-xs transition-colors ${
                                      subActive
                                        ? "bg-[#22c55e]/20 font-semibold text-[#86efac]"
                                        : "text-emerald-100/75 hover:bg-white/10 hover:text-white"
                                    }`}
                                  >
                                    {child.label}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </li>
                      );
                    }

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                            active
                              ? "bg-[#22c55e]/20 text-[#86efac] font-semibold border border-[#4ade80]/20"
                              : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-[#86efac]" : "text-emerald-300/80"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer note */}
      <div className="border-t border-white/10 px-4 py-3 text-[11px] text-emerald-200/70">
        N.S.R Enterprise Operations
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 shadow-lg no-print">
        {content}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw] shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}

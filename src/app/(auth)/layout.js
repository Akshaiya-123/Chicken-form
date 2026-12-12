"use client";

import { Bird } from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f5f7f4]">
      {/* Left enterprise agricultural brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0f3d21] p-10 text-emerald-50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22c55e]/20 border border-[#4ade80]/30 text-[#86efac]">
            <Bird className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-white">
              N.S.R POULTRY FARMS &amp; FEEDS
            </p>
            <p className="text-xs uppercase tracking-widest text-emerald-200/80">
              Enterprise Operations Platform
            </p>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <h1 className="text-3xl font-semibold leading-tight text-white">
            Unified Farm Lifecycle, Egg Distribution &amp; Feed Mill ERP
          </h1>
          <p className="text-sm leading-relaxed text-emerald-100/85">
            Track chick batches, grower-to-layer splits, verified daily egg
            stock, mandal &amp; direct customer billing, and raw material to
            finished feed production with strict approval controls.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
              <p className="text-xs font-semibold text-[#86efac]">Poultry Farm</p>
              <p className="mt-1 text-xs text-emerald-100/80">
                Batches, daily layer entries, verified stock &amp; billing
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
              <p className="text-xs font-semibold text-[#86efac]">Feed Mill</p>
              <p className="mt-1 text-xs text-emerald-100/80">
                Weighment, QC approval, formulas &amp; production
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-emerald-200/70">
          © {new Date().getFullYear()} N.S.R Poultry Farms &amp; Feeds. Authorized
          personnel only.
        </p>
      </div>

      {/* Right auth form container */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

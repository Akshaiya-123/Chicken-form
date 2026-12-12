"use client";

import { Search, X } from "lucide-react";

export function SearchBar({
  value = "",
  onChange,
  placeholder = "Search records...",
  className = "",
}) {
  return (
    <div className={`relative w-full sm:max-w-xs ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64746b]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-[#d4ddd3] bg-white py-2 pl-9 pr-8 text-sm text-[#1c2420] placeholder:text-[#86948a] focus:border-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#14532d]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64746b] hover:bg-stone-100 hover:text-[#1c2420] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

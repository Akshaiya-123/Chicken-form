"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const SIZE_CLASSES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

export function FormModal({
  open,
  onClose,
  title,
  subtitle,
  size = "md",
  children,
  footer,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]">
      <div
        className={`flex max-h-[90vh] w-full flex-col rounded-xl border border-[#e2e8e1] bg-white shadow-xl ${
          SIZE_CLASSES[size] || SIZE_CLASSES.md
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e2e8e1] px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1c2420]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#5c6b61]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#64746b] hover:bg-stone-100 hover:text-[#1c2420] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-[#e2e8e1] bg-[#f8faf7] px-6 py-3.5 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

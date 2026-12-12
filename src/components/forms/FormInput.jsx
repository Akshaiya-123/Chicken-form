"use client";

export function FormInput({
  label,
  name,
  type = "text",
  error,
  hint,
  required = false,
  register,
  className = "",
  ...props
}) {
  const fieldProps = register ? register(name) : { name };
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-semibold uppercase tracking-wide text-[#415046]"
        >
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}
      <input
        id={name}
        type={type}
        {...fieldProps}
        {...props}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#1c2420] placeholder:text-[#86948a] transition-colors focus:outline-none focus:ring-2 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-200"
            : "border-[#d4ddd3] focus:border-[#14532d] focus:ring-[#14532d]/15"
        } disabled:bg-stone-100 disabled:text-stone-500`}
      />
      {hint && !error && <p className="text-xs text-[#64746b]">{hint}</p>}
      {error && (
        <p className="text-xs font-medium text-red-600">
          {error.message || error}
        </p>
      )}
    </div>
  );
}

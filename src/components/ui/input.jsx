/* eslint-disable react/prop-types */
// Adapted from shadcn/ui Input for the project's established colours.
export function Input({ className = "", type = "text", ...props }) {
  return <input type={type} data-slot="input" className={`h-12 w-full min-w-0 rounded-lg border border-[#D6E3E7] bg-white px-3 text-sm text-[#003F51] outline-none placeholder:text-[#90A4AE] focus-visible:border-[#003F51] focus-visible:ring-2 focus-visible:ring-[#003F51]/20 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props} />;
}

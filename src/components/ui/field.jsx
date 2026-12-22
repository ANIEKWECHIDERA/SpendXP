/* eslint-disable react/prop-types */
// Adapted from shadcn/ui Field to use SpendXP's existing Tailwind palette.
export function FieldGroup({ className = "", ...props }) {
  return <div data-slot="field-group" className={`flex flex-col gap-5 ${className}`} {...props} />;
}

export function Field({ className = "", ...props }) {
  return <div data-slot="field" className={`flex min-w-0 flex-col gap-2 ${className}`} {...props} />;
}

export function FieldLabel({ className = "", ...props }) {
  return <label data-slot="field-label" className={`text-sm font-semibold text-[#003F51] ${className}`} {...props} />;
}

export function FieldDescription({ className = "", ...props }) {
  return <p data-slot="field-description" className={`text-xs leading-5 text-[#607D8B] ${className}`} {...props} />;
}

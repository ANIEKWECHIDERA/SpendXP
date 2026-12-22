/* eslint-disable react/prop-types */
export function Spinner({ className = "" }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 animate-spin ${className}`} fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" /><path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
}

export function BusyOverlay({ label = "Please wait..." }) {
  return <div role="status" aria-live="polite" className="fixed inset-0 z-[80] flex items-center justify-center bg-[#003F51]/20 backdrop-blur-[1px]"><div className="flex items-center gap-3 rounded-xl border border-[#D9E5E9] bg-white px-5 py-4 text-sm font-medium text-[#003F51] shadow-xl"><Spinner />{label}</div></div>;
}

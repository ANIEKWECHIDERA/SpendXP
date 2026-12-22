import { useEffect, useState } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Toaster } from "sonner";

export default function FeedbackHost() {
  const [confirmation, setConfirmation] = useState(null);
  useEffect(() => {
    const handleConfirm = (event) => setConfirmation(event.detail);
    window.addEventListener("spendxp-confirm", handleConfirm);
    return () => window.removeEventListener("spendxp-confirm", handleConfirm);
  }, []);

  const finish = (isConfirmed) => {
    confirmation?.resolve({ isConfirmed });
    setConfirmation(null);
  };

  return <>
    <Toaster position="top-right" offset={{ top: "88px", right: "24px" }} mobileOffset={{ top: "88px", left: "16px", right: "16px" }} closeButton richColors toastOptions={{ className: "spendxp-toast" }} />
    <AlertDialog.Root open={Boolean(confirmation)} onOpenChange={(open) => { if (!open && confirmation) finish(false); }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[90] bg-[#001F28]/55 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[91] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#D9E5E9] bg-white p-6 shadow-2xl focus:outline-none">
          <AlertDialog.Title className="text-lg font-semibold text-[#003F51]">{confirmation?.options.title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 text-gray-600">{confirmation?.options.text}</AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Cancel onClick={() => finish(false)} className="rounded-lg border border-[#D9E5E9] px-4 py-2 text-sm font-medium text-[#003F51] hover:bg-[#F3F8F9]">{confirmation?.options.cancelButtonText || "Cancel"}</AlertDialog.Cancel>
            <AlertDialog.Action onClick={() => finish(true)} className="rounded-lg bg-[#003F51] px-4 py-2 text-sm font-medium text-white hover:bg-[#084757]">{confirmation?.options.confirmButtonText || "Continue"}</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  </>;
}

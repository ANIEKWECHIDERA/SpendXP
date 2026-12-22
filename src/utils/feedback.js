import { toast } from "sonner";

const feedback = {
  fire(options) {
    if (options.showCancelButton) {
      return new Promise((resolve) => {
        window.dispatchEvent(new CustomEvent("spendxp-confirm", { detail: { options, resolve } }));
      });
    }
    const show = { success: toast.success, error: toast.error, warning: toast.warning, info: toast.info }[options.icon] || toast;
    show(options.title || "Notice", { description: options.text });
    return Promise.resolve({ isConfirmed: true });
  },
};

export default feedback;

// Tiny app-wide toast bus. Anything (components, thunks) can call toast.success(...);
// <ToastViewport /> in RootLayout renders them. Kept outside Redux because toasts carry callbacks.

const listeners = new Set();
let seq = 0;

const emit = (event) => listeners.forEach((fn) => fn(event));

const show = (options) => {
  const id = ++seq;
  emit({ type: "show", toast: { id, tone: "default", duration: 3500, ...options } });
  return id;
};

export const toast = {
  show,
  success: (message, options) => show({ ...options, message, tone: "success" }),
  error: (message, options) => show({ ...options, message, tone: "error" }),
  info: (message, options) => show({ ...options, message, tone: "info" }),
  dismiss: (id) => emit({ type: "dismiss", id }),
  subscribe: (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

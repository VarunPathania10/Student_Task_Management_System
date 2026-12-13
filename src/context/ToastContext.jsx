// =====================================================
// ToastContext  -  small pop-up messages in the corner ("Task deleted", ...)
// =====================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CircleCheck, X } from "lucide-react";

const ToastContext = createContext(null);

// one message; it closes itself after 3 seconds
function ToastItem({ toast, onClose }) {
  useEffect(function () {
    const timer = setTimeout(function () { onClose(toast.id); }, 3000);
    return function () { clearTimeout(timer); };   // stop the timer if it closes early
  }, [toast.id, onClose]);

  const Icon = toast.type === "error" ? AlertTriangle : CircleCheck;
  return (
    <div className={"toast toast-" + toast.type} role="status">
      <Icon size={18} aria-hidden="true" />
      <span>{toast.message}</span>
      <button type="button" className="toast-close" onClick={function () { onClose(toast.id); }} aria-label="Close message">
        <X size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);   // a counter that does not need to re-draw the page

  const closeToast = useCallback(function (id) {
    setToasts(function (list) { return list.filter(function (t) { return t.id !== id; }); });
  }, []);

  const showToast = useCallback(function (message, type = "success") {
    const id = nextId.current++;
    setToasts(function (list) { return [...list, { id, message, type }].slice(-3); });
  }, []);

  const value = useMemo(function () { return { showToast }; }, [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map(function (toast) {
          return <ToastItem key={toast.id} toast={toast} onClose={closeToast} />;
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

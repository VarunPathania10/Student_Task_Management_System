// =====================================================
// Modal  -  a small "are you sure?" window
// =====================================================
import { useEffect, useRef } from "react";

export default function Modal({ open, title, message, confirmLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null);     // the Cancel button, focused when the window opens
  const lastFocused = useRef(null);   // what was focused before, focused again when it closes

  useEffect(function () {
    if (!open) return;
    lastFocused.current = document.activeElement;
    cancelRef.current.focus();

    function handleKey(event) {
      if (event.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", handleKey);
    return function () {
      window.removeEventListener("keydown", handleKey);
      if (lastFocused.current && lastFocused.current.focus) lastFocused.current.focus();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={onCancel}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"
        onMouseDown={function (e) { e.stopPropagation(); }}>
        <h3 id="modal-title">{title}</h3>
        <p className="text-mid">{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" ref={cancelRef} onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

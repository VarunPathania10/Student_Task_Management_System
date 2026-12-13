// loading and error screens used while the data is being loaded
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";

export function LoadingState({ text }) {
  return (
    <div className="state-box" role="status">
      <Loader2 className="spin" size={26} aria-hidden="true" />
      <p className="text-mid">{text || "Loading your workspace…"}</p>
      <div className="skeleton-grid" aria-hidden="true">
        <div className="skeleton"></div><div className="skeleton"></div><div className="skeleton"></div>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={26} aria-hidden="true" />
      <p>{message}</p>
      <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}><RefreshCw size={14} /> Try again</button>
    </div>
  );
}

// =====================================================
// ProtectedRoute  -  pages that need a login
// Not logged in -> go to Sign in (and come back here afterwards).
// Logged in -> wait for the data to load, then show the page.
// =====================================================
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { ErrorState, LoadingState } from "./StatusViews";

export default function ProtectedRoute() {
  const { user } = useAuth();
  const { status, error, reload } = useData();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }
  if (status === "error") {
    return <div className="container section-tight"><ErrorState message={error} onRetry={reload} /></div>;
  }
  if (status !== "ready") {
    return <div className="container section-tight"><LoadingState /></div>;
  }
  return <Outlet />;
}

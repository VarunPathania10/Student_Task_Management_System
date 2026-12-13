// =====================================================
// main.jsx  -  starts the React app
// HashRouter keeps the page address after a "#" (e.g. .../#/tasks), so refreshing
// any page works on GitHub Pages, which has no server to redirect unknown paths.
// =====================================================
import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { DataProvider } from "./context/DataContext";

import "./styles/global.css";
import "./styles/loader.css";
import "./styles/home.css";
import "./styles/landing.css";
import "./styles/signin.css";
import "./styles/tasks.css";
import "./styles/schedule.css";
import "./styles/subjects.css";
import "./styles/progress.css";
import "./styles/about.css";
import "./styles/components.css";
import "./styles/responsive.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <AuthProvider>
          <DataProvider>
            <App />
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
    </ErrorBoundary>
  </React.StrictMode>
);

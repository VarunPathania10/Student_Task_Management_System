// =====================================================
// App  -  all the pages of Folio and their addresses (React Router)
// =====================================================
import { Route, Routes, useLocation } from "react-router-dom";
import { useState } from "react";
import Loader from "./components/Loader";
import ScrollManager from "./components/ScrollManager";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import SignIn from "./pages/SignIn";
import Home from "./pages/Home";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Subjects from "./pages/Subjects";
import Progress from "./pages/Progress";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

// the loading screen says something different depending on the first page opened
function loaderTextFor(path) {
  if (path === "/") return "Preparing your workspace";
  if (path === "/signin") return "Securing your session";
  return "Initializing your workspace";
}

export default function App() {
  const location = useLocation();
  // worked out once, for the first page only
  const [loaderText] = useState(function () { return loaderTextFor(location.pathname); });

  return (
    <>
      <Loader text={loaderText} />
      <ScrollManager />
      <Routes>
        {/* public pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn />} />

        {/* pages with the menu bar and footer */}
        <Route element={<AppLayout />}>
          <Route path="/about" element={<About />} />

          {/* pages that need a login */}
          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<Home />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/progress" element={<Progress />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

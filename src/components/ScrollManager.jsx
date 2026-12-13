// =====================================================
// ScrollManager  -  scrolls to the top when the page changes
// (pages that jump to a section handle that themselves)
// =====================================================
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollManager() {
  const location = useLocation();
  useEffect(function () {
    if (location.state && (location.state.scrollTo || location.state.focus || location.state.editId)) {
      return;
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.state]);
  return null;
}

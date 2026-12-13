// =====================================================
// Navbar  -  the menu bar at the top of every page
// =====================================================
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// one list of links, drawn with map()
const navLinks = [
  { label: "Home", to: "/home" },
  { label: "Dashboard", to: "/home", scrollTo: "dashboard" },
  { label: "Tasks", to: "/tasks" },
  { label: "Calendar", to: "/calendar" },
  { label: "Subjects", to: "/subjects" },
  { label: "Progress", to: "/progress" },
  { label: "About", to: "/about" }
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);   // is the mobile (hamburger) menu open?

  // close the mobile menu whenever the page changes
  useEffect(function () {
    setMenuOpen(false);
  }, [location.pathname, location.key]);

  // close the mobile menu with the Escape key
  useEffect(function () {
    if (!menuOpen) return;
    function handleKey(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return function () { window.removeEventListener("keydown", handleKey); };
  }, [menuOpen]);

  function handleLogout(event) {
    event.preventDefault();
    logout().then(function () {
      navigate("/signin", { replace: true });
    });
  }

  return (
    <header className="site-header">
      <div className="nav-bar">
        <Link to={user ? "/home" : "/"} className="brand"><span className="brand-mark">F</span> Folio</Link>

        {/* the checkbox is what the CSS uses to open the mobile menu; React controls it with menuOpen */}
        <input type="checkbox" id="nav-toggle" className="nav-toggle" checked={menuOpen}
          onChange={function (e) { setMenuOpen(e.target.checked); }} />
        <label htmlFor="nav-toggle" className="hamburger" aria-label="Open menu">
          <span></span><span></span><span></span>
        </label>

        <nav className="nav-menu">
          <ul className="nav-list">
            {navLinks.map(function (link) {
              // "Dashboard" is a jump to a section of Home, so it is never shown as the active page
              if (link.scrollTo) {
                return (
                  <li key={link.label}>
                    <Link to={link.to} state={{ scrollTo: link.scrollTo }}>{link.label}</Link>
                  </li>
                );
              }
              return (
                <li key={link.label}>
                  <NavLink to={link.to} className={function ({ isActive }) { return isActive ? "active" : ""; }}>
                    {link.label}
                  </NavLink>
                </li>
              );
            })}
            {user && (
              <li>
                <a href="#logout" id="logout-link" title="Log out" onClick={handleLogout}>
                  <LogOut size={15} aria-hidden="true" className="nav-icon" />
                  {user.name.split(" ")[0]} · Logout
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

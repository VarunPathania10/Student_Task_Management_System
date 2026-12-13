// =====================================================
// Footer  -  shown at the bottom of every page
// =====================================================
import { Fragment } from "react";
import { Link } from "react-router-dom";

const navigateLinks = [
  { label: "Home", to: "/home" },
  { label: "Tasks", to: "/tasks" },
  { label: "Calendar", to: "/calendar" },
  { label: "Subjects", to: "/subjects" },
  { label: "Progress", to: "/progress" }
];

const exploreLinks = [
  { label: "About Folio", to: "/about" },
  { label: "Task Manager", to: "/tasks" },
  { label: "Study Schedule", to: "/calendar" },
  { label: "Your Subjects", to: "/subjects" },
  { label: "Your Progress", to: "/progress" }
];

const bottomLinks = [
  { label: "About", to: "/about" },
  { label: "Tasks", to: "/tasks" },
  { label: "Schedule", to: "/calendar" }
];

// the Landing page footer is for visitors who are not signed in yet
const landingLinks = {
  explore: [
    { label: "About Folio", to: "/about" },
    { label: "Sign in", to: "/signin" }
  ],
  bottom: [
    { label: "About", to: "/about" },
    { label: "Sign in", to: "/signin" }
  ]
};

export default function Footer({ variant, onFeaturesClick }) {
  const onLanding = variant === "landing";
  const explore = onLanding ? landingLinks.explore : exploreLinks;
  const bottom = onLanding ? landingLinks.bottom : bottomLinks;

  return (
    <footer className="site-footer">
      <div className="footer-main">

        <div className="footer-brand">
          <Link to={onLanding ? "/" : "/home"} className="footer-logo">
            <span className="footer-logo-mark">F</span>
            <span>Folio</span>
          </Link>
          <p className="footer-description">
            A smarter way for students to organize tasks, manage schedules, and stay on track.
          </p>
          <div className="footer-status">
            <span className="status-dot"></span>
            Built for students
          </div>
        </div>

        <div className="footer-column">
          <h4>Navigate</h4>
          {navigateLinks.map(function (link) {
            return <Link key={link.label} to={link.to}>{link.label}</Link>;
          })}
        </div>

        <div className="footer-column">
          <h4>Explore</h4>
          {explore.map(function (link) {
            return <Link key={link.label} to={link.to}>{link.label}</Link>;
          })}
          {onLanding && <a href="#features" onClick={function (e) { e.preventDefault(); onFeaturesClick(); }}>Features</a>}
        </div>

        <div className="footer-cta">
          <div className="footer-cta-icon">✦</div>
          <h3>Stay organized.</h3>
          <p>Plan your work, track your progress, and make every study session count.</p>
          <Link to={onLanding ? "/signin" : "/tasks"} className="footer-cta-btn">
            {onLanding ? "Get Started" : "Start Planning"}
            <span>→</span>
          </Link>
        </div>

      </div>

      <div className="footer-bottom">
        <div className="footer-copyright">© 2026 Folio. Built for better study days.</div>
        <div className="footer-bottom-links">
          {bottom.map(function (link, index) {
            return (
              <Fragment key={link.label}>
                {index > 0 && <span>•</span>}
                <Link to={link.to}>{link.label}</Link>
              </Fragment>
            );
          })}
        </div>
        <div className="footer-made">Student Task Management System</div>
      </div>
    </footer>
  );
}

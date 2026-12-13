// =====================================================
// Landing  -  the public front page
// =====================================================
import { useRef } from "react";
import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";
import StatsCard from "../components/StatsCard";
import Footer from "../components/Footer";
import { features } from "../data/initialData";
import { appScreens } from "../data/images";

const previewStats = [
  { value: 24, label: "Tasks tracked", accent: "" },
  { value: 5, label: "Subjects", accent: "teal" },
  { value: 86, label: "Productivity score", accent: "gold" },
  { value: 12, label: "Day streak", accent: "rose" }
];

const steps = [
  { num: 1, title: "Sign in", text: "Enter your workspace in a few seconds — no setup required." },
  { num: 2, title: "Add your work", text: "Log tasks, classes and exams for every subject you're taking." },
  { num: 3, title: "Track your progress", text: "Watch completion rings and productivity scores update as you go." }
];

export default function Landing() {
  useDocumentTitle("Folio — Student Task Management System");
  const featuresRef = useRef(null);   // "See what's inside" scrolls here

  function scrollToFeatures() {
    featuresRef.current.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <header className="site-header">
        <div className="nav-bar">
          <Link to="/" className="brand"><span className="brand-mark">F</span> Folio</Link>
          <nav className="nav-actions">
            <Link to="/about" className="btn btn-ghost btn-sm">About</Link>
            <Link to="/signin" className="btn btn-primary btn-sm">Sign in</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* ============ HERO ============ */}
        <section className="hero">
          <div className="container hero-inner">
            <div className="eyebrow-row"><span className="chip chip-medium">Built for B.Tech students</span></div>
            <h1>Every deadline, class and grade — in one calm workspace.</h1>
            <p>Folio brings your tasks, timetable, subjects and progress together in a single, well-organized ledger — so nothing slips through the cracks before your next exam.</p>
            <div className="hero-actions">
              <Link to="/signin" className="btn btn-primary">Get started →</Link>
              <button type="button" className="btn btn-ghost" onClick={scrollToFeatures}>See what's inside</button>
            </div>
          </div>
        </section>

        {/* ============ PREVIEW STATS ============ */}
        <section className="section-tight">
          <div className="container">
            <div className="grid grid-4">
              {previewStats.map(function (s) { return <StatsCard key={s.label} value={s.value} label={s.label} accent={s.accent} />; })}
            </div>
          </div>
        </section>

        {/* ============ FEATURES ============ */}
        <section className="section-tight" id="features" ref={featuresRef}>
          <div className="container">
            <div className="section-heading"><h2>Everything in one ledger</h2></div>
            <div className="grid grid-3">
              {features.map(function (f) {
                return (
                  <div className={"ledger-card " + f.tone} key={f.title}>
                    <strong>{f.title}</strong>
                    <p className="text-dim" style={{ fontSize: "0.85rem", marginTop: "6px" }}>{f.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ APP SCREENS (images come from the appScreens array) ============ */}
        <section className="section-tight">
          <div className="container">
            <div className="section-heading"><h2>A look inside</h2></div>
            <div className="screen-gallery">
              {appScreens.map(function (image) {
                return (
                  <figure className="screen-card" key={image.id}>
                    <img src={image.src} alt={image.alt} loading="lazy" />
                    <figcaption>{image.caption}</figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ HOW IT WORKS ============ */}
        <section className="section-tight">
          <div className="container">
            <div className="section-heading"><h2>How it works</h2></div>
            <div className="steps-row">
              {steps.map(function (step) {
                return (
                  <div className="step-card" key={step.num}>
                    <div className="step-num">{step.num}</div>
                    <h3>{step.title}</h3>
                    <p className="text-dim" style={{ fontSize: "0.88rem" }}>{step.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ QUOTE ============ */}
        <section className="section-tight">
          <div className="container">
            <div className="landing-quote">
              <p>"Small, consistent effort on the right tasks beats last-minute cramming, every single time."</p>
              <cite>— Folio Study Tips</cite>
            </div>
          </div>
        </section>

        {/* ============ FINAL CTA ============ */}
        <section className="section-tight">
          <div className="container">
            <div className="cta-band">
              <h2>Ready to get organized?</h2>
              <p>Sign in and see today's schedule, tasks due soon, and your progress — all on one dashboard.</p>
              <Link to="/signin" className="btn btn-primary">Get started →</Link>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="landing" onFeaturesClick={scrollToFeatures} />
    </>
  );
}

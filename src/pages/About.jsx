// =====================================================
// About  -  what Folio is, its features, and the team
// =====================================================
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import PageHero from "../components/PageHero";
import { features } from "../data/initialData";
import { teamMembers } from "../data/images";

const benefits = [
  "— One place to see everything due this week, instead of five different apps.",
  "— Visual priority and difficulty cues make planning faster.",
  "— A progress view that turns effort into something you can actually see."
];

const technologies = [
  { label: "HTML5", className: "chip chip-medium" },
  { label: "CSS3", className: "chip chip-low" },
  { label: "CSS Grid & Flexbox", className: "chip chip-violet" },
  { label: "JavaScript", className: "chip chip-medium" },
  { label: "React", className: "chip chip-low" },
  { label: "React Router", className: "chip chip-violet" },
  { label: "localStorage", className: "chip" },
  { label: "Responsive design", className: "chip" }
];

export default function About() {
  useDocumentTitle("About — Folio");
  const { user } = useAuth();

  return (
    <>
      <PageHero chip="College project" title="About Folio">
        A student task management system built as a front-end college project — one consistent theme, from the loading screen to the last footer link.
      </PageHero>

      <section className="section-tight">
        <div className="container grid grid-2">
          <div className="panel">
            <h3 style={{ marginBottom: "10px" }}>What Folio is</h3>
            <p className="text-mid">Folio is a dashboard for keeping every academic responsibility — assignments, exams, class timetables and long-term progress — in one place, styled after a scholar's personal ledger rather than a generic to-do app.</p>
          </div>
          <div className="panel">
            <h3 style={{ marginBottom: "10px" }}>Why it exists</h3>
            <p className="text-mid">Students juggle deadlines across many subjects and tools. This project explores what a single, calm, well-organized home for that information could look like, built with HTML, CSS, JavaScript and React.</p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="section-heading"><h2>Main features</h2></div>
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

      <section className="section-tight">
        <div className="container grid grid-2">
          <div>
            <div className="section-heading"><h2>Benefits for students</h2></div>
            <ul style={{ display: "flex", flexDirection: "column", gap: "10px", color: "var(--text-mid)", listStyle: "none" }}>
              {benefits.map(function (b) { return <li key={b}>{b}</li>; })}
            </ul>
          </div>
          <div>
            <div className="section-heading"><h2>Technologies used</h2></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {technologies.map(function (t) { return <span key={t.label} className={t.className}>{t.label}</span>; })}
            </div>
            <p className="text-dim" style={{ marginTop: "16px", fontSize: "0.85rem" }}>Login, tasks, events and progress are handled with JavaScript and saved in the browser using localStorage. The dashboard (home page) is built with React.</p>
          </div>
        </div>
      </section>

      {/* ============ TEAM (images come from the teamMembers array) ============ */}
      <section className="section-tight">
        <div className="container">
          <div className="section-heading"><h2>Our team</h2></div>
          <div className="grid grid-3">
            {teamMembers.map(function (member) {
              return (
                <div className="panel team-card" key={member.id}>
                  <img src={member.src} alt={member.alt} width="64" height="64" loading="lazy" />
                  <div>
                    <h3>{member.name}</h3>
                    <p className="team-role">{member.role}</p>
                    <p className="text-dim" style={{ fontSize: "0.85rem" }}>{member.work}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <h3 style={{ marginBottom: "6px" }}>Project information</h3>
              <p className="text-dim" style={{ fontSize: "0.88rem" }}>B.Tech Computer Science · Web Technologies Coursework · Semester 5, 2026</p>
            </div>
            <Link to={user ? "/home" : "/signin"} className="btn btn-primary">Get started →</Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ---------- 2. Profile card + productivity score ----------
import { forwardRef } from "react";
import { getInitials } from "../../utils/dates";
import Ring from "../Ring";

// forwardRef lets the Home page keep a ref to this section (the "Dashboard" link scrolls here)
const ProfileSection = forwardRef(function ProfileSection({ user, score, streak }, ref) {
  let scoreNote = "Finish a few tasks to raise your score";
  if (score >= 80) {
    scoreNote = "Excellent work, keep it up!";
  } else if (score >= 50) {
    scoreNote = "Good progress, keep going";
  }

  return (
    <section className="section-tight" id="dashboard" ref={ref}>
      <div className="container grid grid-2" style={{ alignItems: "stretch" }}>
        <div className="profile-card">
          <div className="avatar">{getInitials(user.name)}</div>
          <div className="profile-meta">
            <h3>{user.name}</h3>
            <p className="text-dim">{user.guest ? "Guest account · data is saved in this browser" : "Student · " + user.email}</p>
            <p className="text-dim">Study streak: <span className="accent-gold">{streak} {streak === 1 ? "day" : "days"} 🔥</span></p>
          </div>
        </div>

        <div className="panel" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px" }}>
          <div>
            <p className="text-dim" style={{ fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>Productivity score</p>
            <p className="stat-num accent-teal">{score}<span style={{ fontSize: "1rem", color: "var(--text-dim)" }}>/100</span></p>
            <p className="text-dim" style={{ fontSize: "0.85rem" }}>{scoreNote}</p>
          </div>
          <Ring percent={score} text={score + "%"} note="on track" />
        </div>
      </div>
    </section>
  );
});

export default ProfileSection;

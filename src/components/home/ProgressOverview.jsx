// ---------- 6. Progress overview ----------
import { Link } from "react-router-dom";
import ProgressBar from "../ProgressBar";

export default function ProgressOverview({ counts, hours }) {
  const goal = 18;
  const goalPercent = Math.min(100, Math.round((hours / goal) * 100));

  return (
    <section className="section-tight">
      <div className="container">
        <div className="section-heading"><h2>Progress overview</h2><Link className="see-all" to="/progress">Full report →</Link></div>
        <div className="panel">
          <ProgressBar label="Overall completion" valueText={counts.percent + "%"} percent={counts.percent} />
          <div style={{ height: "18px" }}></div>
          <ProgressBar label={"Weekly study goal (" + goal + " hrs)"} valueText={hours + " / " + goal + " hrs"} percent={goalPercent} fillClass="fill-teal" />
        </div>
      </div>
    </section>
  );
}

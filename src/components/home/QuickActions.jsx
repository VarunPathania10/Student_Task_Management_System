// ---------- 4. Quick actions ----------
import { useNavigate } from "react-router-dom";

export default function QuickActions() {
  const navigate = useNavigate();
  return (
    <section className="section-tight">
      <div className="container">
        <div className="panel" style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <p className="text-mid">Quick actions</p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {/* the Tasks / Calendar page reads "focus" and puts the cursor in the right form */}
            <button type="button" className="btn btn-primary" onClick={function () { navigate("/tasks", { state: { focus: "add-task" } }); }}>+ Add task</button>
            <button type="button" className="btn" onClick={function () { navigate("/calendar", { state: { focus: "add-event" } }); }}>+ Add event</button>
          </div>
        </div>
      </div>
    </section>
  );
}

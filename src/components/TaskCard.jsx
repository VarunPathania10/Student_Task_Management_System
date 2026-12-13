// =====================================================
// TaskCard  -  one task in the ledger
// =====================================================
import { Archive, ArchiveRestore, Pencil, X } from "lucide-react";
import { completedText, daysLeft, dueText } from "../utils/dates";
import { isOverdue } from "../utils/stats";
import { subjectIcons } from "../data/initialData";

export default function TaskCard({ task, onToggle, onEdit, onArchive, onDelete }) {
  let chip;
  let dateLine;
  const overdue = !task.done && isOverdue(task);

  if (task.done) {
    chip = <span className="chip chip-done">Done</span>;
    dateLine = <span>✅ {task.doneOn ? completedText(task.doneOn) : "Completed"}</span>;
  } else if (overdue) {
    const late = Math.abs(daysLeft(task.due));
    chip = <span className="chip chip-overdue">Overdue · {late}{late === 1 ? " day" : " days"}</span>;
    dateLine = <span>📅 {dueText(task.due)}</span>;
  } else {
    chip = <span className={"chip chip-" + task.priority.toLowerCase()}>{task.priority}</span>;
    dateLine = <span>📅 {dueText(task.due)}</span>;
  }

  const icon = subjectIcons[task.subject] || "📚";

  return (
    <div className={"task-card" + (overdue ? " is-overdue" : "")}>
      <input type="checkbox" className="check" aria-label="Mark complete" checked={task.done}
        onChange={function (e) { onToggle(task.id, e.target.checked); }} />
      <div className="task-body">
        <div className="task-top-row"><h4>{task.title}</h4>{chip}</div>
        {task.desc && <p className="text-mid" style={{ fontSize: "0.9rem" }}>{task.desc}</p>}
        <div className="task-meta">
          <span>{icon} {task.subject}</span>
          {dateLine}
          {task.hours ? <span>⏱ {task.hours} hrs estimated</span> : null}
          {task.difficulty && <span>⚡ Difficulty: {task.difficulty}</span>}
          <span>🏷 {task.category}</span>
        </div>
      </div>
      <div className="task-actions">
        <button type="button" className="icon-btn" title="Edit" aria-label="Edit" onClick={function () { onEdit(task.id); }}>
          <Pencil size={15} />
        </button>
        <button type="button" className="icon-btn" title={task.archived ? "Restore" : "Archive"} aria-label={task.archived ? "Restore" : "Archive"}
          onClick={function () { onArchive(task.id); }}>
          {task.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
        </button>
        <button type="button" className="icon-btn" title="Delete" aria-label="Delete" onClick={function () { onDelete(task.id); }}>
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

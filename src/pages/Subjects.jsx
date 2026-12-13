// =====================================================
// Subjects  -  one card per course, with progress buttons and its next task
// =====================================================
import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import PageHero from "../components/PageHero";
import ProgressBar from "../components/ProgressBar";
import Modal from "../components/Modal";
import { dueText, getInitials } from "../utils/dates";
import { getNextTaskForSubject } from "../utils/stats";

const emptySubject = { name: "", code: "", teacher: "", credits: "3" };

export default function Subjects() {
  useDocumentTitle("Subjects — Folio");
  const { tasks, subjects, changeSubjectProgress, addSubject, removeSubject } = useData();
  const { showToast } = useToast();
  const [form, setForm] = useState(emptySubject);
  const [formMessage, setFormMessage] = useState({ text: "", tone: "" });
  const [removeName, setRemoveName] = useState(null);

  // the text under each card, worked out from the tasks (same wording as before)
  const cards = useMemo(function () {
    return subjects.map(function (s) {
      const next = getNextTaskForSubject(tasks, s.name);
      let upcoming = "No pending tasks. You're all caught up!";
      if (next !== null) {
        upcoming = "Upcoming: " + next.title.split(" — ").pop() + ", " + dueText(next.due).toLowerCase().replace("was due", "overdue —") + ".";
      }
      let examText = "No exam scheduled yet";
      tasks.forEach(function (t) {
        if (t.subject === s.name && t.category === "Exam" && !t.done && !t.archived) {
          examText = "Exam: " + dueText(t.due).replace("Due ", "").replace("Was due ", "was ");
        }
      });
      return { subject: s, upcoming: upcoming, examText: examText };
    });
  }, [subjects, tasks]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(function (old) { return { ...old, [name]: value }; });
  }

  function handleAdd(event) {
    event.preventDefault();
    const name = form.name.trim();
    const credits = Number(form.credits);
    if (name === "") {
      setFormMessage({ text: "Please enter a subject name.", tone: "error" });
      return;
    }
    if (subjects.some(function (s) { return s.name.toLowerCase() === name.toLowerCase(); })) {
      setFormMessage({ text: "You already have a subject with this name.", tone: "error" });
      return;
    }
    if (!Number.isInteger(credits) || credits < 1 || credits > 10) {
      setFormMessage({ text: "Credits must be a whole number from 1 to 10.", tone: "error" });
      return;
    }
    const code = (form.code.trim() || getInitials(name)).slice(0, 3).toUpperCase();
    addSubject({ name: name, code: code, teacher: form.teacher.trim() || "Instructor not set", credits: credits });
    setForm(emptySubject);
    setFormMessage({ text: "Subject added!", tone: "ok" });
  }

  function confirmRemove() {
    removeSubject(removeName);
    setRemoveName(null);
    showToast("Subject removed");
  }
  const closeModal = useCallback(function () { setRemoveName(null); }, []);

  return (
    <>
      <PageHero chip={subjects.length + " subjects this semester"} title="Subjects">
        Everything tied to each course — instructor, credits, progress and what's coming up. Use the + and − buttons to update how much of a course you have finished.
      </PageHero>

      <section className="section-tight">
        <div className="container grid grid-3" id="subject-grid">
          {cards.map(function ({ subject: s, upcoming, examText }) {
            return (
              <div className="subject-card" key={s.name}>
                <div className="subject-top">
                  <div>
                    <h3>{s.name}</h3>
                    <p className="text-dim" style={{ fontSize: "0.85rem" }}>{s.teacher} · {s.credits} credits</p>
                  </div>
                  <div className="subject-tag" style={{ background: s.tagBg }}>{s.code}</div>
                </div>
                <ProgressBar label="Course progress" valueText={s.progress + "%"} percent={s.progress} fillClass={s.fillClass} fillStyle={s.fillStyle} />
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button type="button" className="icon-btn" title="Decrease progress by 5%" aria-label="Decrease progress by 5%"
                    onClick={function () { changeSubjectProgress(s.name, -5); }}><Minus size={14} /></button>
                  <button type="button" className="icon-btn" title="Increase progress by 5%" aria-label="Increase progress by 5%"
                    onClick={function () { changeSubjectProgress(s.name, 5); }}><Plus size={14} /></button>
                  <span className="text-dim" style={{ fontSize: "0.78rem" }}>Update progress</span>
                </div>
                <p className="text-mid" style={{ fontSize: "0.85rem" }}>{upcoming}</p>
                <p className="text-dim" style={{ fontSize: "0.8rem" }}>{examText}</p>
                <div className="subject-links">
                  <Link to="/tasks" state={{ search: s.name }} className="see-all">View tasks →</Link>
                  {s.custom && (
                    <button type="button" className="icon-btn" title="Remove subject" aria-label="Remove subject"
                      onClick={function () { setRemoveName(s.name); }}><Trash2 size={14} /></button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============ ADD A SUBJECT ============ */}
      <section className="section-tight">
        <div className="container">
          <div className="section-heading"><h2>Add a subject</h2></div>
          <form className="panel" noValidate onSubmit={handleAdd}>
            <div className="form-grid form-grid-4">
              <div className="field">
                <label htmlFor="s-name">Subject name</label>
                <input id="s-name" name="name" type="text" placeholder="e.g. Operating Systems" value={form.name} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="s-code">Short code</label>
                <input id="s-code" name="code" type="text" maxLength={3} placeholder="OS" value={form.code} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="s-teacher">Instructor</label>
                <input id="s-teacher" name="teacher" type="text" placeholder="e.g. Dr. K. Mehta" value={form.teacher} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="s-credits">Credits</label>
                <input id="s-credits" name="credits" type="number" min="1" max="10" value={form.credits} onChange={handleChange} />
              </div>
            </div>
            <div className="form-actions"><button type="submit" className="btn btn-primary">Add subject</button></div>
            {formMessage.text && <p className={"form-note note-" + formMessage.tone} aria-live="polite">{formMessage.text}</p>}
          </form>
        </div>
      </section>

      <Modal open={removeName !== null} title="Remove subject" message={"Remove " + removeName + "? Its tasks stay on the Tasks page."}
        confirmLabel="Remove" onConfirm={confirmRemove} onCancel={closeModal} />
    </>
  );
}

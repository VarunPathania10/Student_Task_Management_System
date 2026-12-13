// =====================================================
// Tasks  -  add, edit, tick off, search, filter, archive and delete tasks
// =====================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import useTasks from "../hooks/useTasks";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import PageHero from "../components/PageHero";
import TaskCard from "../components/TaskCard";
import Modal from "../components/Modal";

const defaultNote = "Your tasks are saved in this browser, so they will still be here when you come back.";

// the filter pills, drawn with map()
const filters = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending", title: "Everything that is not completed yet (including overdue)" },
  { value: "upcoming", label: "Upcoming", title: "Pending tasks that are not overdue yet" },
  { value: "high", label: "High priority" },
  { value: "overdue", label: "Overdue" },
  { value: "done", label: "Completed" },
  { value: "archived", label: "Archived" }
];

// which groups each filter shows
const visibleGroups = {
  all: ["high", "overdue", "pending", "done"],
  pending: ["high", "overdue", "pending"],
  upcoming: ["high", "pending"],     // these two groups are not overdue
  high: ["high"],
  overdue: ["overdue"],
  done: ["done"],
  archived: ["archived"]
};

const groupTitles = [
  { key: "high", title: "High priority" },
  { key: "overdue", title: "Overdue" },
  { key: "pending", title: "Pending tasks" },
  { key: "done", title: "Completed tasks" },
  { key: "archived", title: "Archived tasks" }
];

const radioOptions = {
  priority: ["Low", "Medium", "High"],
  category: ["Assignment", "Exam", "Project", "Homework"],
  difficulty: ["Easy", "Medium", "Hard"]
};

function emptyForm(subjects) {
  return {
    title: "", subject: subjects.length > 0 ? subjects[0].name : "", due: "", hours: "", desc: "",
    priority: "Low", category: "Assignment", difficulty: "Easy"
  };
}

export default function Tasks() {
  useDocumentTitle("Tasks — Folio");
  const { tasks, counts, groups, addTask, updateTask, deleteTask, setTaskDone, toggleArchive } = useTasks();
  const { subjects } = useData();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState(function () { return emptyForm(subjects); });
  const [editingId, setEditingId] = useState(null);   // null = adding, a number = editing that task
  const [message, setMessage] = useState({ text: defaultNote, tone: "" });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);      // which task the "are you sure?" window is about

  const titleRef = useRef(null);       // the Task title input
  const formSectionRef = useRef(null); // the "Add a task" section

  // put a task's details into the form so it can be changed
  const startEditing = useCallback(function (id) {
    const task = tasks.find(function (t) { return t.id === id; });
    if (!task) return;
    setEditingId(id);
    setForm({
      title: task.title, subject: task.subject, due: task.due, hours: task.hours === undefined ? "" : String(task.hours),
      desc: task.desc || "", priority: task.priority, category: task.category, difficulty: task.difficulty || "Easy"
    });
    setMessage({ text: "Editing \"" + task.title + "\". Change what you need, then press Save changes.", tone: "ok" });
    formSectionRef.current.scrollIntoView({ behavior: "smooth" });
    titleRef.current.focus({ preventScroll: true });
  }, [tasks]);

  // other pages can send us here to add, edit or search (Home, Calendar, Subjects)
  useEffect(function () {
    const state = location.state;
    if (!state) return;
    if (state.focus === "add-task") {
      formSectionRef.current.scrollIntoView({ behavior: "smooth" });
      titleRef.current.focus({ preventScroll: true });
    }
    if (state.editId) {
      startEditing(state.editId);
    }
    if (state.search) {
      setSearch(state.search);
    }
    // clear the request so it does not run again on refresh
    navigate(location.pathname, { replace: true, state: null });
  }, [location.key]);   // eslint-disable-line react-hooks/exhaustive-deps

  // go back to the normal "Add a task" form
  function stopEditing() {
    setEditingId(null);
    setForm(emptyForm(subjects));
    setMessage({ text: defaultNote, tone: "" });
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(function (old) { return { ...old, [name]: value }; });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    const hours = form.hours;

    // --- check the inputs ---
    let problem = "";
    if (title === "") problem = "Please enter a task title.";
    else if (title.length > 80) problem = "The title is too long (maximum 80 characters).";
    else if (form.due === "" || isNaN(new Date(form.due + "T00:00:00"))) problem = "Please choose a valid due date.";
    else if (hours !== "" && (isNaN(Number(hours)) || Number(hours) < 0 || Number(hours) > 100)) problem = "Estimated time must be a number between 0 and 100.";
    if (problem) {
      setMessage({ text: problem, tone: "error" });
      if (problem.indexOf("title") !== -1) titleRef.current.focus();
      return;
    }

    const details = { ...form, title: title, desc: form.desc.trim() };
    if (editingId !== null) {
      updateTask(editingId, details);
      setEditingId(null);
      setForm(emptyForm(subjects));
      setMessage({ text: "Task updated!", tone: "ok" });
    } else {
      addTask(details);
      setForm(emptyForm(subjects));
      setMessage({ text: "Task added!", tone: "ok" });
    }
    // go back to showing all tasks so the new / changed one is visible
    setFilter("all");
    setSearch("");
  }

  function handleReset() {
    setForm(emptyForm(subjects));
    setMessage({ text: defaultNote, tone: "" });
  }

  function handleArchive(id) {
    const task = tasks.find(function (t) { return t.id === id; });
    toggleArchive(id);
    showToast(task && task.archived ? "Task restored" : "Task archived");
  }

  function confirmDelete() {
    deleteTask(deleteId);
    if (editingId === deleteId) stopEditing();   // the task we were editing no longer exists
    setDeleteId(null);
    showToast("Task deleted");
  }
  const closeModal = useCallback(function () { setDeleteId(null); }, []);

  // the groups after the search box is applied
  const shownGroups = useMemo(function () {
    const words = search.trim().toLowerCase();
    const result = {};
    groupTitles.forEach(function (g) {
      result[g.key] = groups[g.key].filter(function (t) {
        if (words === "") return true;
        const text = (t.title + " " + t.subject + " " + (t.desc || "") + " " + t.category).toLowerCase();
        return text.indexOf(words) !== -1;
      });
    });
    return result;
  }, [groups, search]);

  const visible = visibleGroups[filter];
  const anythingShown = visible.some(function (key) { return shownGroups[key].length > 0; });

  return (
    <>
      <PageHero chip={counts.total + " total · " + counts.pending + " pending"} title="Tasks">
        Every assignment, project and exam in one ledger. Tick a box to mark something done, use the ✎ button to edit a task, use the filters to find tasks quickly, and delete or archive the ones you no longer need.
      </PageHero>

      {/* ============ ADD / EDIT TASK FORM ============ */}
      <section className="section-tight" id="add-task" ref={formSectionRef}>
        <div className="container">
          <div className="section-heading"><h2 id="form-heading">{editingId !== null ? "Edit task" : "Add a task"}</h2></div>
          <form className="panel" id="task-form" noValidate onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="t-title">Task title</label>
                <input id="t-title" name="title" type="text" placeholder="e.g. Operating Systems Assignment 4"
                  ref={titleRef} value={form.title} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="t-subject">Subject</label>
                <select id="t-subject" name="subject" value={form.subject} onChange={handleChange}>
                  {subjects.map(function (s) { return <option key={s.name}>{s.name}</option>; })}
                </select>
              </div>
              <div className="field">
                <label htmlFor="t-due">Due date</label>
                <input id="t-due" name="due" type="date" value={form.due} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="t-time">Estimated time (hours)</label>
                <input id="t-time" name="hours" type="number" min="0" step="0.5" placeholder="2.5" value={form.hours} onChange={handleChange} />
              </div>
              <div className="field full">
                <label htmlFor="t-desc">Description</label>
                <textarea id="t-desc" name="desc" placeholder="Notes about what this task involves…" value={form.desc} onChange={handleChange}></textarea>
              </div>
              {["priority", "category", "difficulty"].map(function (group) {
                return (
                  <div className="field" key={group}>
                    <label>{group.charAt(0).toUpperCase() + group.slice(1)}</label>
                    <div className="radio-group">
                      {radioOptions[group].map(function (option) {
                        return (
                          <label key={option}>
                            <input type="radio" name={group} value={option} checked={form[group] === option} onChange={handleChange} /> {option}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" id="task-submit">{editingId !== null ? "Save changes" : "Add task"}</button>
              {editingId === null
                ? <button type="button" className="btn btn-ghost" id="task-reset" onClick={handleReset}>Clear form</button>
                : <button type="button" className="btn btn-ghost" id="cancel-edit" onClick={stopEditing}>Cancel edit</button>}
            </div>
            <p className={"form-note" + (message.tone ? " note-" + message.tone : "")} id="form-message" aria-live="polite">{message.text}</p>
          </form>
        </div>
      </section>

      {/* ============ SEARCH + FILTERS ============ */}
      <section className="section-tight">
        <div className="container">
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} aria-hidden="true" />
              <input type="search" placeholder="Search tasks…" aria-label="Search tasks" value={search}
                onChange={function (e) { setSearch(e.target.value); }} />
              {search && (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={function () { setSearch(""); }}>
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="filter-row">
              {filters.map(function (f) {
                return (
                  <span key={f.value} className="filter-item">
                    <input className="filter-pill" type="radio" name="filter" id={"f-" + f.value} value={f.value}
                      checked={filter === f.value} onChange={function () { setFilter(f.value); }} />
                    <label htmlFor={"f-" + f.value} title={f.title}>{f.label}</label>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============ TASK GROUPS ============ */}
      {groupTitles.map(function (g) {
        if (visible.indexOf(g.key) === -1 || shownGroups[g.key].length === 0) return null;
        return (
          <section className="section-tight" id={"sec-" + g.key} key={g.key}>
            <div className="container">
              <div className="section-heading"><h2>{g.title}</h2></div>
              <div className="task-list">
                {shownGroups[g.key].map(function (task) {
                  return (
                    <TaskCard key={task.id} task={task} onToggle={setTaskDone} onEdit={startEditing}
                      onArchive={handleArchive} onDelete={setDeleteId} />
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      {!anythingShown && (
        <section className="section-tight" id="empty-section">
          <div className="container">
            <div className="panel" style={{ textAlign: "center" }}>
              <p className="text-mid">No tasks to show here. Add one using the form above!</p>
            </div>
          </div>
        </section>
      )}

      <Modal open={deleteId !== null} title="Delete task" message="Delete this task? This cannot be undone."
        confirmLabel="Delete" onConfirm={confirmDelete} onCancel={closeModal} />
    </>
  );
}

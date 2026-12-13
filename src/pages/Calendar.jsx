// =====================================================
// Calendar  -  month calendar, weekly timetable, events, deadlines and exam countdown
// =====================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Pencil, X } from "lucide-react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import PageHero from "../components/PageHero";
import Modal from "../components/Modal";
import ProgressBar from "../components/ProgressBar";
import { dateBadge, daysLeft, dueText, formatTime, makeDateString, todayString } from "../utils/dates";
import { findSubject, getNextExam } from "../utils/stats";
import { dayNames, monthNames, timetable, timetableTimes, weekdayNames } from "../data/initialData";

const calendarHeads = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const eventTypes = ["Class", "Lab", "Exam", "Study session", "Other event"];
const emptyEvent = { title: "", type: "Class", date: "", time: "" };

// "Week of Sep 14 – Sep 20"
function weekLabel() {
  const today = new Date();
  const weekday = today.getDay();                 // 0 = Sunday
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date();
  monday.setDate(today.getDate() + mondayOffset);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const start = dateBadge(makeDateString(monday));
  const finish = dateBadge(makeDateString(sunday));
  return "Week of " + start.month + " " + start.day + " – " + finish.month + " " + finish.day;
}

export default function Calendar() {
  useDocumentTitle("Schedule — Folio");
  const { tasks, events, subjects, addTask, deleteTask, setTaskDone, addEvent, deleteEvent } = useData();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // month calendar state (calMonth: 0 = January ... 11 = December)
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(todayString());

  // quick-add form (day panel) and event form
  const [quick, setQuick] = useState({ title: "", subject: subjects.length ? subjects[0].name : "", priority: "Medium" });
  const [dayMessage, setDayMessage] = useState({ text: "Tasks added here are saved on the Tasks page too.", tone: "" });
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [eventMessage, setEventMessage] = useState({ text: "Events are saved in this browser and show up on your dashboard on the day they happen.", tone: "" });
  const [deleteTaskId, setDeleteTaskId] = useState(null);

  const dayPanelRef = useRef(null);
  const eventSectionRef = useRef(null);
  const eventTitleRef = useRef(null);

  // the Home page "+ Add event" button sends us here
  useEffect(function () {
    if (location.state && location.state.focus === "add-event") {
      eventSectionRef.current.scrollIntoView({ behavior: "smooth" });
      eventTitleRef.current.focus({ preventScroll: true });
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.key]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- month grid ----------
  const visibleTasks = useMemo(function () {
    return tasks.filter(function (t) { return !t.archived; });
  }, [tasks]);

  const monthDays = useMemo(function () {
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();   // 0 = Sunday
    const blanks = firstWeekday === 0 ? 6 : firstWeekday - 1;      // week starts on Monday
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dateText = makeDateString(new Date(calYear, calMonth, day));
      days.push({
        day: day,
        dateText: dateText,
        tasks: visibleTasks.filter(function (t) { return t.due === dateText; }),
        events: events.filter(function (e) { return e.date === dateText; })
      });
    }
    return { blanks: blanks, days: days };
  }, [calYear, calMonth, visibleTasks, events]);

  function goToMonth(year, month) {
    const first = new Date(year, month, 1);          // JavaScript fixes month 12 -> January of next year
    setCalYear(first.getFullYear());
    setCalMonth(first.getMonth());
    // select today if we are in the current month, otherwise the 1st
    const today = new Date();
    if (first.getFullYear() === today.getFullYear() && first.getMonth() === today.getMonth()) {
      setSelectedDate(todayString());
    } else {
      setSelectedDate(makeDateString(first));
    }
  }

  // ---------- selected day ----------
  const selected = new Date(selectedDate + "T00:00:00");
  const dayTitle = weekdayNames[selected.getDay()] + ", " + selected.getDate() + " " + monthNames[selected.getMonth()] + " " + selected.getFullYear();
  const dayTasks = visibleTasks.filter(function (t) { return t.due === selectedDate; });
  const dayEvents = events.filter(function (e) { return e.date === selectedDate; });

  function handleQuickAdd(event) {
    event.preventDefault();
    const title = quick.title.trim();
    if (title === "") {
      setDayMessage({ text: "Please type a task title first.", tone: "error" });
      return;
    }
    if (title.length > 80) {
      setDayMessage({ text: "The title is too long (maximum 80 characters).", tone: "error" });
      return;
    }
    addTask({
      title: title, subject: quick.subject, due: selectedDate, hours: "", desc: "",
      priority: quick.priority, category: "Assignment", difficulty: "Medium"
    });
    setQuick(function (old) { return { ...old, title: "" }; });
    setDayMessage({ text: "Task added to " + selectedDate + "!", tone: "ok" });
  }

  // ---------- events ----------
  const sortedEvents = useMemo(function () {
    return [...events].sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return (a.time || "") < (b.time || "") ? -1 : 1;
    });
  }, [events]);

  function handleEventChange(event) {
    const { name, value } = event.target;
    setEventForm(function (old) { return { ...old, [name]: value }; });
  }

  function handleAddEvent(event) {
    event.preventDefault();
    if (eventForm.title.trim() === "") {
      setEventMessage({ text: "Please enter an event title.", tone: "error" });
      eventTitleRef.current.focus();
      return;
    }
    if (eventForm.date === "") {
      setEventMessage({ text: "Please choose a date.", tone: "error" });
      return;
    }
    addEvent({ ...eventForm, title: eventForm.title.trim() });
    setEventForm(emptyEvent);
    setEventMessage({ text: "Event added to your calendar!", tone: "ok" });
  }

  function handleDeleteEvent(id) {
    deleteEvent(id);
    showToast("Event deleted");
  }

  function confirmDeleteTask() {
    deleteTask(deleteTaskId);
    setDeleteTaskId(null);
    showToast("Task deleted");
  }
  const closeModal = useCallback(function () { setDeleteTaskId(null); }, []);

  // ---------- upcoming deadlines (tasks + events) ----------
  const deadlines = useMemo(function () {
    const items = [];
    tasks.forEach(function (t) {
      if (!t.done && !t.archived && daysLeft(t.due) >= 0) {
        items.push({ key: "t" + t.id, date: t.due, title: t.title, note: t.subject + " · " + dueText(t.due) });
      }
    });
    events.forEach(function (e) {
      if (daysLeft(e.date) >= 0) {
        items.push({ key: "e" + e.id, date: e.date, title: e.title, note: e.type + (e.time ? ", " + formatTime(e.time) : "") });
      }
    });
    items.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return items.slice(0, 5);
  }, [tasks, events]);

  const exam = useMemo(function () { return getNextExam(tasks, events); }, [tasks, events]);
  const examSubject = exam && exam.subject ? findSubject(subjects, exam.subject) : null;

  const todayColumn = new Date().getDay() - 1;   // Monday = 0

  return (
    <>
      <PageHero chip={weekLabel()} title="Schedule & calendar">
        Your class timetable, deadlines and study sessions, side by side.
      </PageHero>

      {/* ============ MONTH CALENDAR ============ */}
      <section className="section-tight" id="calendar">
        <div className="container">
          <div className="section-heading"><h2>Month calendar</h2></div>

          <div className="calendar-toolbar">
            <button type="button" className="icon-btn" id="cal-prev" aria-label="Previous month" title="Previous month"
              onClick={function () { goToMonth(calYear, calMonth - 1); }}><ChevronLeft size={16} /></button>
            <h3 id="cal-title">{monthNames[calMonth] + " " + calYear}</h3>
            <button type="button" className="icon-btn" id="cal-next" aria-label="Next month" title="Next month"
              onClick={function () { goToMonth(calYear, calMonth + 1); }}><ChevronRight size={16} /></button>
            <button type="button" className="btn btn-sm" id="cal-today"
              onClick={function () { goToMonth(new Date().getFullYear(), new Date().getMonth()); }}>Today</button>
          </div>

          <div className="calendar-wrap">
            <div className="calendar-grid" id="cal-grid">
              {calendarHeads.map(function (h) { return <div className="cal-head" key={h}>{h}</div>; })}
              {Array.from({ length: monthDays.blanks }).map(function (_, i) { return <div className="cal-empty" key={"b" + i}></div>; })}
              {monthDays.days.map(function (d) {
                let classes = "cal-day";
                if (d.dateText === todayString()) classes += " is-today";
                if (d.dateText === selectedDate) classes += " is-selected";
                const items = [
                  ...d.tasks.map(function (t) { return { key: "t" + t.id, text: t.title, cls: "chip-" + t.priority.toLowerCase() + "-bg" + (t.done ? " is-done" : ""), dot: "dot-" + t.priority.toLowerCase() }; }),
                  ...d.events.map(function (e) { return { key: "e" + e.id, text: e.title, cls: "chip-event-bg", dot: "dot-event" }; })
                ];
                return (
                  <button type="button" className={classes} data-date={d.dateText} key={d.dateText}
                    onClick={function () {
                      setSelectedDate(d.dateText);
                      if (window.innerWidth < 760 && dayPanelRef.current) dayPanelRef.current.scrollIntoView({ behavior: "smooth" });
                    }}>
                    <span className="cal-number">{d.day}</span>
                    {items.slice(0, 2).map(function (item) { return <span key={item.key} className={"cal-chip " + item.cls}>{item.text}</span>; })}
                    {items.length > 2 && <span className="cal-more">+{items.length - 2} more</span>}
                    <span className="cal-dots">{items.map(function (item) { return <span key={item.key} className={"cal-dot " + item.dot}></span>; })}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="form-note calendar-legend">
            <span className="legend-dot dot-high"></span> High
            <span className="legend-dot dot-medium"></span> Medium
            <span className="legend-dot dot-low"></span> Low
            <span className="legend-dot dot-event"></span> Event
            · Click a date to see and manage what is on it.
          </p>

          {/* details of the selected date */}
          <div className="panel day-panel" id="day-panel" ref={dayPanelRef}>
            <h3 id="day-title">{dayTitle}</h3>
            <div id="day-items">
              {dayTasks.length === 0 && dayEvents.length === 0 && (
                <p className="text-mid">Nothing on this date. Use the box below to add a task.</p>
              )}
              {dayTasks.map(function (t) {
                return (
                  <div className="day-row" key={"t" + t.id}>
                    <input type="checkbox" className="check" aria-label="Mark complete" checked={t.done}
                      onChange={function (e) { setTaskDone(t.id, e.target.checked); }} />
                    <div className={"day-row-text" + (t.done ? " is-done" : "")}>
                      <strong>{t.title}</strong>
                      <p className="text-dim" style={{ fontSize: "0.82rem" }}>{t.subject} · {t.category} · {t.priority} priority</p>
                    </div>
                    <div className="day-row-actions">
                      <Link className="icon-btn" to="/tasks" state={{ editId: t.id }} title="Edit on the Tasks page" aria-label="Edit on the Tasks page"><Pencil size={14} /></Link>
                      <button type="button" className="icon-btn" title="Delete task" aria-label="Delete task" onClick={function () { setDeleteTaskId(t.id); }}><X size={14} /></button>
                    </div>
                  </div>
                );
              })}
              {dayEvents.map(function (e) {
                return (
                  <div className="day-row" key={"e" + e.id}>
                    <span className="chip chip-medium">Event</span>
                    <div className="day-row-text">
                      <strong>{e.title}</strong>
                      <p className="text-dim" style={{ fontSize: "0.82rem" }}>{e.type}{e.time ? " · " + formatTime(e.time) : ""}</p>
                    </div>
                    <div className="day-row-actions">
                      <button type="button" className="icon-btn" title="Delete event" aria-label="Delete event" onClick={function () { handleDeleteEvent(e.id); }}><X size={14} /></button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="day-add-form" id="day-form" noValidate onSubmit={handleQuickAdd}>
              <input type="text" id="day-new-title" placeholder="Quick add a task for this date…" aria-label="New task title"
                value={quick.title} onChange={function (e) { setQuick({ ...quick, title: e.target.value }); }} />
              <select id="day-new-subject" aria-label="Subject" value={quick.subject}
                onChange={function (e) { setQuick({ ...quick, subject: e.target.value }); }}>
                {subjects.map(function (s) { return <option key={s.name}>{s.name}</option>; })}
              </select>
              <select id="day-new-priority" aria-label="Priority" value={quick.priority}
                onChange={function (e) { setQuick({ ...quick, priority: e.target.value }); }}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm">+ Add task</button>
            </form>
            <p className={"form-note" + (dayMessage.tone ? " note-" + dayMessage.tone : "")} id="day-message" aria-live="polite">{dayMessage.text}</p>
          </div>
        </div>
      </section>

      {/* ============ WEEKLY TIMETABLE ============ */}
      <section className="section-tight">
        <div className="container">
          <div className="section-heading"><h2>Weekly timetable</h2></div>
          <div className="timetable-wrap">
            <table className="timetable">
              <thead>
                <tr>
                  <th>Time</th>
                  {dayNames.map(function (name, index) {
                    const isToday = index === todayColumn;
                    return <th key={name} style={isToday ? { color: "var(--gold)" } : undefined}>{isToday ? name + " (today)" : name}</th>;
                  })}
                </tr>
              </thead>
              <tbody id="timetable-body">
                {timetable.map(function (row, r) {
                  return (
                    <tr key={timetableTimes[r]}>
                      <td>{timetableTimes[r]}</td>
                      {row.map(function (slot, c) {
                        return <td key={c}>{slot === null ? "—" : <span className={"slot slot-" + slot[0]}>{slot[1]}</span>}</td>;
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ============ ADD EVENT FORM ============ */}
      <section className="section-tight" id="add-event" ref={eventSectionRef}>
        <div className="container">
          <div className="section-heading"><h2>Add an event or study session</h2></div>
          <form className="panel" id="event-form" noValidate onSubmit={handleAddEvent}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="e-title">Event title</label>
                <input id="e-title" name="title" type="text" placeholder="e.g. Group study — Operating Systems"
                  ref={eventTitleRef} value={eventForm.title} onChange={handleEventChange} />
              </div>
              <div className="field">
                <label htmlFor="e-type">Type</label>
                <select id="e-type" name="type" value={eventForm.type} onChange={handleEventChange}>
                  {eventTypes.map(function (t) { return <option key={t}>{t}</option>; })}
                </select>
              </div>
              <div className="field">
                <label htmlFor="e-date">Date</label>
                <input id="e-date" name="date" type="date" value={eventForm.date} onChange={handleEventChange} />
              </div>
              <div className="field">
                <label htmlFor="e-time">Time</label>
                <input id="e-time" name="time" type="time" value={eventForm.time} onChange={handleEventChange} />
              </div>
            </div>
            <div className="form-actions"><button type="submit" className="btn btn-primary">Add to calendar</button></div>
            <p className={"form-note" + (eventMessage.tone ? " note-" + eventMessage.tone : "")} id="event-message" aria-live="polite">{eventMessage.text}</p>
          </form>
        </div>
      </section>

      {/* ============ YOUR EVENTS ============ */}
      {sortedEvents.length > 0 && (
        <section className="section-tight" id="my-events-section">
          <div className="container">
            <div className="section-heading"><h2>Your events</h2></div>
            <div className="task-list" id="my-events">
              {sortedEvents.map(function (e) {
                const badge = dateBadge(e.date);
                return (
                  <div className="panel event-card" key={e.id}>
                    <div className="date-badge"><strong>{badge.day}</strong><span>{badge.month}</span></div>
                    <div style={{ flex: 1 }}>
                      <strong>{e.title}</strong>
                      <p className="text-dim" style={{ fontSize: "0.85rem" }}>{e.type}{e.time ? " · " + formatTime(e.time) : ""}</p>
                    </div>
                    <button type="button" className="icon-btn" title="Delete event" aria-label="Delete event" onClick={function () { handleDeleteEvent(e.id); }}><X size={14} /></button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============ UPCOMING DEADLINES / EXAM COUNTDOWN ============ */}
      <section className="section-tight">
        <div className="container grid grid-2">
          <div>
            <div className="section-heading"><h2>Upcoming deadlines</h2></div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }} id="deadline-list">
              {deadlines.length === 0 && <div className="panel"><p className="text-mid">Nothing coming up. Enjoy the free time!</p></div>}
              {deadlines.map(function (item) {
                const badge = dateBadge(item.date);
                return (
                  <div className="panel event-card" key={item.key}>
                    <div className="date-badge"><strong>{badge.day}</strong><span>{badge.month}</span></div>
                    <div><strong>{item.title}</strong><p className="text-dim" style={{ fontSize: "0.85rem" }}>{item.note}</p></div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="section-heading"><h2>Exam countdown</h2></div>
            <div className="panel" style={{ textAlign: "center" }} id="exam-box">
              {exam === null
                ? <p className="text-mid">No upcoming exams. Add an Exam task or event to start a countdown.</p>
                : (
                  <>
                    <p className="text-dim" style={{ fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>{exam.title}</p>
                    <p className="stat-num accent-rose" style={{ fontSize: "2.6rem" }}>
                      {daysLeft(exam.due) === 0 ? "Today" : daysLeft(exam.due) + (daysLeft(exam.due) === 1 ? " day" : " days")}
                    </p>
                    {examSubject && (
                      <>
                        <ProgressBar percent={examSubject.progress} fillClass="fill-rose" />
                        <p className="text-dim" style={{ marginTop: "10px", fontSize: "0.85rem" }}>{examSubject.name} course {examSubject.progress}% complete</p>
                      </>
                    )}
                  </>
                )}
            </div>
          </div>
        </div>
      </section>

      <Modal open={deleteTaskId !== null} title="Delete task" message="Delete this task? This cannot be undone."
        confirmLabel="Delete" onConfirm={confirmDeleteTask} onCancel={closeModal} />
    </>
  );
}

// =====================================================
// Progress  -  every number here is worked out from your saved tasks
// =====================================================
import { useMemo } from "react";
import { useData } from "../context/DataContext";
import useTasks from "../hooks/useTasks";
import useDocumentTitle from "../hooks/useDocumentTitle";
import PageHero from "../components/PageHero";
import StatsCard from "../components/StatsCard";
import ProgressBar from "../components/ProgressBar";
import Ring from "../components/Ring";
import { daysFromToday, daysLeft } from "../utils/dates";
import { findSubject, getHoursThisWeek, getNextExam, getProductivityScore, getStreak } from "../utils/stats";

const barNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Progress() {
  useDocumentTitle("Progress — Folio");
  const { events, subjects } = useData();
  const { tasks, counts } = useTasks();

  const numbers = useMemo(function () {
    // bar chart: tasks finished on each day of this week
    const weekday = new Date().getDay();
    const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
    const bars = barNames.map(function (name, d) {
      const dayText = daysFromToday(mondayOffset + d);
      const finished = tasks.filter(function (t) { return t.done && t.doneOn === dayText && !t.archived; }).length;
      // each finished task adds 25% height (small minimum so the bar is visible)
      return { name: name, finished: finished, height: Math.min(100, 8 + finished * 25) };
    });

    // assignments
    const assignments = tasks.filter(function (t) { return t.category === "Assignment" && !t.archived; });
    const assignDone = assignments.filter(function (t) { return t.done; }).length;

    return {
      hours: getHoursThisWeek(tasks),
      score: getProductivityScore(tasks),
      streak: getStreak(tasks),
      bars: bars,
      assignDone: assignDone,
      assignTotal: assignments.length,
      assignPercent: assignments.length === 0 ? 0 : Math.round((assignDone / assignments.length) * 100),
      exam: getNextExam(tasks, events)
    };
  }, [tasks, events]);

  const examSubject = numbers.exam && numbers.exam.subject ? findSubject(subjects, numbers.exam.subject) : null;

  const topStats = [
    { label: "Overall completion", value: counts.percent + "%", accent: "gold" },
    { label: "Completed this week", value: numbers.hours + " hrs", accent: "teal" },
    { label: "Tasks completed", value: counts.done + " / " + counts.total, accent: "" },
    { label: "Productivity score", value: numbers.score, accent: "violet" }
  ];

  const goals = [
    { title: "Finish all pending tasks", text: counts.pending + " task(s) still pending", tone: "" },
    { title: "Clear all overdue work", text: counts.overdue === 0 ? "Nothing overdue. Great work!" : counts.overdue + " overdue task(s) to clear", tone: "card-teal" },
    { title: "30-day study streak", text: numbers.streak + " of 30 days so far", tone: "card-violet" }
  ];

  return (
    <>
      <PageHero chip="This semester" title="Progress">
        A performance snapshot — completion rate, study hours and where each subject stands.
      </PageHero>

      {/* ============ TOP STATS ============ */}
      <section className="section-tight">
        <div className="container grid grid-4">
          {topStats.map(function (s) { return <StatsCard key={s.label} value={s.value} label={s.label} accent={s.accent} />; })}
        </div>
      </section>

      {/* ============ RING + WEEKLY PRODUCTIVITY BAR CHART ============ */}
      <section className="section-tight">
        <div className="container grid grid-2">
          <div className="panel" style={{ display: "flex", alignItems: "center", gap: "26px" }}>
            <Ring percent={counts.percent} text={counts.percent + "%"} note="complete" />
            <div>
              <h3 style={{ fontSize: "1.1rem", marginBottom: "6px" }}>Overall completion</h3>
              <p className="text-dim" style={{ fontSize: "0.88rem" }}>
                {counts.done} of {counts.total} tasks finished. {counts.pending} pending, {counts.overdue} overdue.
              </p>
            </div>
          </div>

          <div className="panel">
            <h3 style={{ fontSize: "1.1rem", marginBottom: "14px" }}>Weekly productivity <span className="text-dim" style={{ fontSize: "0.8rem", fontWeight: 500 }}>(tasks finished each day)</span></h3>
            <div className="bar-chart" id="p-bars">
              {numbers.bars.map(function (bar) {
                return (
                  <div className="bar-col" key={bar.name}>
                    <div className="bar" style={{ height: bar.height + "%" }} title={bar.finished + " task(s) finished"}></div>
                    <span>{bar.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============ SUBJECT PROGRESS ============ */}
      <section className="section-tight">
        <div className="container">
          <div className="section-heading"><h2>Subject progress</h2></div>
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: "18px" }} id="p-subjects">
            {subjects.map(function (s) {
              return <ProgressBar key={s.name} label={s.name} valueText={s.progress + "%"} percent={s.progress} fillClass={s.fillClass} fillStyle={s.fillStyle} />;
            })}
          </div>
        </div>
      </section>

      {/* ============ ASSIGNMENT & EXAM PREP PROGRESS ============ */}
      <section className="section-tight">
        <div className="container grid grid-2">
          <div className="panel">
            <h3 style={{ fontSize: "1.1rem", marginBottom: "12px" }}>Assignment progress</h3>
            <ProgressBar label="Assignments completed" valueText={numbers.assignDone + " / " + numbers.assignTotal} percent={numbers.assignPercent} fillClass="fill-teal" />
          </div>
          <div className="panel">
            <h3 style={{ fontSize: "1.1rem", marginBottom: "12px" }}>Exam preparation progress</h3>
            <div id="p-exam">
              {numbers.exam === null && <p className="text-mid">No upcoming exams.</p>}
              {numbers.exam !== null && examSubject === null && (
                <p className="text-mid">{numbers.exam.title} in {daysLeft(numbers.exam.due)} days.</p>
              )}
              {numbers.exam !== null && examSubject !== null && (
                <ProgressBar label={numbers.exam.title} valueText={examSubject.progress + "%"} percent={examSubject.progress} fillClass="fill-rose" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============ ACADEMIC GOALS ============ */}
      <section className="section-tight">
        <div className="container">
          <div className="section-heading"><h2>Academic goals</h2></div>
          <div className="grid grid-3">
            {goals.map(function (g) {
              return (
                <div className={"ledger-card " + g.tone} key={g.title}>
                  <strong>{g.title}</strong>
                  <p className="text-dim" style={{ fontSize: "0.85rem", marginTop: "6px" }}>{g.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

// =====================================================
// Home  -  the student's dashboard
// =====================================================
import { useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import useTasks from "../hooks/useTasks";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getHoursThisWeek, getNextExam, getProductivityScore, getStreak } from "../utils/stats";
import Hero from "../components/home/Hero";
import ProfileSection from "../components/home/ProfileSection";
import QuickStats from "../components/home/QuickStats";
import QuickActions from "../components/home/QuickActions";
import TodaySchedule from "../components/home/TodaySchedule";
import TasksDueSoon from "../components/home/TasksDueSoon";
import ProgressOverview from "../components/home/ProgressOverview";
import RecentlyCompleted from "../components/home/RecentlyCompleted";
import Motivation from "../components/home/Motivation";

export default function Home() {
  const { user } = useAuth();
  const { events } = useData();
  const { tasks, counts, setTaskDone } = useTasks();
  const { showToast } = useToast();
  const location = useLocation();
  const dashboardRef = useRef(null);   // the profile/score section

  useDocumentTitle(user.name.split(" ")[0] + "'s Dashboard — Folio");

  // the "Dashboard" menu link asks us to scroll down to the dashboard section
  useEffect(function () {
    if (location.state && location.state.scrollTo === "dashboard" && dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.key, location.state]);

  // numbers are only worked out again when the tasks or events change
  const stats = useMemo(function () {
    return {
      score: getProductivityScore(tasks),
      streak: getStreak(tasks),
      hours: getHoursThisWeek(tasks),
      nextExam: getNextExam(tasks, events)
    };
  }, [tasks, events]);

  // called when "Mark as done" is clicked
  function markDone(id) {
    setTaskDone(id, true);
    showToast("Task marked as done");
  }

  return (
    <>
      <Hero user={user} tasks={tasks} nextExam={stats.nextExam} />
      <ProfileSection ref={dashboardRef} user={user} score={stats.score} streak={stats.streak} />
      <QuickStats counts={counts} />
      <QuickActions />

      <section className="section-tight">
        <div className="container grid grid-2">
          <TodaySchedule events={events} />
          <TasksDueSoon tasks={tasks} onDone={markDone} />
        </div>
      </section>

      <ProgressOverview counts={counts} hours={stats.hours} />

      <section className="section-tight">
        <div className="container grid grid-2">
          <RecentlyCompleted tasks={tasks} />
          <Motivation />
        </div>
      </section>
    </>
  );
}

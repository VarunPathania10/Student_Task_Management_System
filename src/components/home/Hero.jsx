// ---------- 1. Welcome / hero ----------
import { daysLeft } from "../../utils/dates";
import { monthNames, weekdayNames } from "../../data/initialData";

export default function Hero({ user, tasks, nextExam }) {
  const today = new Date();
  const dateText = weekdayNames[today.getDay()] + ", " + today.getDate() + " " + monthNames[today.getMonth()];

  // how many tasks are due in the next 7 days?
  const dueSoon = tasks.filter(function (task) {
    return !task.done && !task.archived && daysLeft(task.due) >= 0 && daysLeft(task.due) <= 7;
  }).length;

  let message = "You have no tasks due in the next 7 days.";
  if (dueSoon === 1) {
    message = "You have 1 task due in the next 7 days.";
  } else if (dueSoon > 1) {
    message = "You have " + dueSoon + " tasks due in the next 7 days.";
  }
  if (nextExam !== null) {
    const days = daysLeft(nextExam.due);
    message += " Your next exam is " + nextExam.title + " " + (days === 0 ? "today" : "in " + days + (days === 1 ? " day" : " days")) + ".";
  }
  message += " Here's where things stand today.";

  const firstName = user.name.split(" ")[0];

  return (
    <section className="page-hero">
      <div className="container">
        <div className="eyebrow-row"><span className="chip chip-medium">{dateText}</span></div>
        <h1>{user.guest ? "Welcome, Guest." : "Welcome back, " + firstName + "."}</h1>
        <p>{message}</p>
      </div>
    </section>
  );
}

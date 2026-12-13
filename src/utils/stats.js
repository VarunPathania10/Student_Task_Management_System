// =====================================================
// stats.js  -  numbers for the Home and Progress pages
// Every number is worked out from the tasks, events and subjects you pass in.
// =====================================================
import { daysFromToday, daysLeft } from "./dates";
import { timetable, timetableTimes } from "../data/initialData";

// a task is overdue if it is not done and its date has passed
export function isOverdue(task) {
  return task.done === false && daysLeft(task.due) < 0;
}

// counts used by the home page, progress page, etc.
export function getTaskCounts(tasks) {
  const counts = { total: 0, done: 0, pending: 0, overdue: 0, upcoming: 0 };
  tasks.forEach(function (task) {
    if (task.archived) {
      return; // archived tasks are not counted
    }
    counts.total++;
    if (task.done) {
      counts.done++;
    } else {
      counts.pending++;
      if (isOverdue(task)) {
        counts.overdue++;
      } else {
        counts.upcoming++;
      }
    }
  });
  counts.percent = counts.total === 0 ? 0 : Math.round((counts.done / counts.total) * 100);
  return counts;
}

// how many days in a row (up to today) you have finished at least one task
export function getStreak(tasks) {
  const days = {};
  tasks.forEach(function (task) {
    if (task.done && task.doneOn) {
      days[task.doneOn] = true;
    }
  });
  let streak = 0;
  // if nothing is done today yet, start counting from yesterday
  let offset = days[daysFromToday(0)] ? 0 : -1;
  while (days[daysFromToday(offset)]) {
    streak++;
    offset--;
  }
  return streak;
}

// total hours of tasks finished in the last 7 days
export function getHoursThisWeek(tasks) {
  let total = 0;
  tasks.forEach(function (task) {
    if (task.done && task.doneOn && !task.archived) {
      const ago = -daysLeft(task.doneOn);
      if (ago >= 0 && ago < 7) {
        total += Number(task.hours) || 0;
      }
    }
  });
  return total;
}

// productivity score out of 100:
// 70% depends on how many tasks are done, 30% on having no overdue tasks
export function getProductivityScore(tasks) {
  const counts = getTaskCounts(tasks);
  if (counts.total === 0) {
    return 0;
  }
  const noOverdue = 100 - Math.min(100, counts.overdue * 25);
  return Math.round(counts.percent * 0.7 + noOverdue * 0.3);
}

// the next exam: an Exam task that is not done, or an Exam event
// returns { title, due, subject } or null
export function getNextExam(tasks, events) {
  let best = null;
  tasks.forEach(function (t) {
    if (t.category === "Exam" && !t.done && !t.archived && daysLeft(t.due) >= 0) {
      if (best === null || t.due < best.due) {
        best = { title: t.title, due: t.due, subject: t.subject };
      }
    }
  });
  events.forEach(function (e) {
    if (e.type === "Exam" && daysLeft(e.date) >= 0) {
      if (best === null || e.date < best.due) {
        best = { title: e.title, due: e.date, subject: null };
      }
    }
  });
  return best;
}

// the first pending task of a subject (earliest due date)
export function getNextTaskForSubject(tasks, subjectName) {
  let best = null;
  tasks.forEach(function (t) {
    if (t.subject === subjectName && !t.done && !t.archived) {
      if (best === null || t.due < best.due) {
        best = t;
      }
    }
  });
  return best;
}

// finds one subject by its name
export function findSubject(subjects, name) {
  return subjects.find(function (s) { return s.name === name; }) || null;
}

// returns today's classes, e.g. [{time: "9:00 – 10:00", type: "class", text: "Data Structures"}]
// (Saturday and Sunday have no classes)
export function getTodayClasses() {
  const weekday = new Date().getDay();   // 0 = Sunday ... 6 = Saturday
  if (weekday === 0 || weekday === 6) {
    return [];
  }
  const column = weekday - 1;            // Monday = column 0
  const result = [];
  timetable.forEach(function (row, index) {
    const slot = row[column];
    if (slot !== null) {
      result.push({ time: timetableTimes[index], type: slot[0], text: slot[1] });
    }
  });
  return result;
}
